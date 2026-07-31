const crypto = require("crypto");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/apiResponse");
const { signToken, sendTokenCookie } = require("../utils/jwtHelper");
const { AppError } = require("../middleware/errorHandler");

// ── POST /api/auth/login ───────────────────────────────────────────────────
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Fetch user with password (select: false on schema)
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS"));
  }

  if (user.status === "Inactive") {
    return next(new AppError("Your account is deactivated. Contact admin.", 403, "ACCOUNT_INACTIVE"));
  }

  const token = signToken({ id: user._id, role: user.role });
  sendTokenCookie(res, token);

  // Strip sensitive fields before responding
  user.password = undefined;

  return successResponse(res, { token, user }, "Login successful");
});

// ── POST /api/auth/logout ──────────────────────────────────────────────────
const logout = asyncHandler(async (req, res) => {
  res.cookie("jwt", "loggedout", {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
  });
  return successResponse(res, {}, "Logged out successfully");
});

// ── GET /api/auth/me ───────────────────────────────────────────────────────
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  return successResponse(res, user, "User profile retrieved");
});

// ── PUT /api/auth/me ───────────────────────────────────────────────────────
const updateMe = asyncHandler(async (req, res, next) => {
  // Prevent password update via this route
  if (req.body.password || req.body.confirmPassword) {
    return next(new AppError("Use /change-password to update your password.", 400, "VALIDATION_ERROR"));
  }

  const allowedFields = ["name", "phone", "location", "avatar", "department"];
  const updateData = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updateData[field] = req.body[field];
  });

  const updated = await User.findByIdAndUpdate(req.user._id, updateData, {
    new: true,
    runValidators: true,
  });

  return successResponse(res, updated, "Profile updated successfully");
});

// ── POST /api/auth/forgot-password ────────────────────────────────────────
const forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) {
    return next(new AppError("No user found with that email address.", 404, "NOT_FOUND"));
  }

  const resetToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // In production this would send an email. For now return the token in dev.
  const resetURL = `${req.protocol}://${req.get("host")}/api/auth/reset-password/${resetToken}`;

  if (process.env.NODE_ENV === "production") {
    // TODO: integrate nodemailer here
    return successResponse(res, {}, "Password reset link has been sent to your email.");
  }

  return successResponse(
    res,
    { resetToken, resetURL },
    "Password reset token generated (dev mode — token returned directly)"
  );
});

// ── POST /api/auth/reset-password/:token ──────────────────────────────────
const resetPassword = asyncHandler(async (req, res, next) => {
  const hashedToken = crypto
    .createHash("sha256")
    .update(req.params.token)
    .digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select("+passwordResetToken +passwordResetExpires");

  if (!user) {
    return next(new AppError("Token is invalid or has expired.", 400, "INVALID_TOKEN"));
  }

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  const token = signToken({ id: user._id, role: user.role });
  sendTokenCookie(res, token);

  return successResponse(res, { token }, "Password reset successful");
});

// ── PUT /api/auth/change-password ─────────────────────────────────────────
const changePassword = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id).select("+password");

  if (!(await user.comparePassword(req.body.currentPassword))) {
    return next(new AppError("Current password is incorrect.", 401, "INVALID_CREDENTIALS"));
  }

  user.password = req.body.newPassword;
  await user.save();

  const token = signToken({ id: user._id, role: user.role });
  sendTokenCookie(res, token);

  return successResponse(res, { token }, "Password changed successfully");
});

// ── POST /api/auth/register (Admin only) ──────────────────────────────────
const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, department, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return next(new AppError("A user with this email already exists.", 409, "DUPLICATE_KEY"));
  }

  const user = await User.create({ name, email, password, role, department, phone });
  user.password = undefined;

  return successResponse(res, user, "User registered successfully", 201);
});

module.exports = {
  login,
  logout,
  getMe,
  updateMe,
  forgotPassword,
  resetPassword,
  changePassword,
  register,
};
