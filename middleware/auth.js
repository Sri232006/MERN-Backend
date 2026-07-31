const { verifyToken } = require("../utils/jwtHelper");
const { AppError } = require("./errorHandler");
const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/User");

/**
 * Protect middleware — verifies JWT from Authorization header or cookie.
 * Attaches the authenticated user to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // 1. Check Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }
  // 2. Fall back to cookie
  else if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  if (!token) {
    return next(new AppError("You are not logged in. Please log in to get access.", 401, "UNAUTHORIZED"));
  }

  // Verify token
  const decoded = verifyToken(token);

  // Check user still exists
  const currentUser = await User.findById(decoded.id).select("-password -passwordResetToken -passwordResetExpires");
  if (!currentUser) {
    return next(new AppError("The user belonging to this token no longer exists.", 401, "UNAUTHORIZED"));
  }

  // Check if user is active
  if (currentUser.status === "Inactive" || currentUser.status === "Suspended") {
    return next(new AppError("Your account has been deactivated. Contact admin.", 403, "ACCOUNT_INACTIVE"));
  }

  req.user = currentUser;
  next();
});

/**
 * Authorize middleware factory — restricts access to specific roles.
 * Usage: authorize("Admin", "HOD")
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required.", 401, "UNAUTHORIZED"));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Role '${req.user.role}' is not permitted to perform this action.`,
          403,
          "FORBIDDEN"
        )
      );
    }

    next();
  };
};

module.exports = { protect, authorize };
