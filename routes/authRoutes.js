const express = require("express");
const router = express.Router();

const {
  login,
  logout,
  getMe,
  updateMe,
  forgotPassword,
  resetPassword,
  changePassword,
  register,
} = require("../controllers/authController");

const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator,
} = require("../validators/authValidator");

// Public routes
router.post("/login",   loginValidator, validate, login);
router.post("/logout",  logout);
router.post("/forgot-password", forgotPasswordValidator, validate, forgotPassword);
router.post("/reset-password/:token", resetPasswordValidator, validate, resetPassword);

// Protected routes
router.get("/me",             protect, getMe);
router.put("/me",             protect, updateMe);
router.put("/change-password", protect, changePasswordValidator, validate, changePassword);

// Admin-only: create a new system user
router.post("/register", protect, authorize("Admin"), register);

module.exports = router;
