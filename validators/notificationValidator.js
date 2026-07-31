const { body } = require("express-validator");

const createNotificationValidator = [
  body("title")
    .trim()
    .notEmpty().withMessage("Title is required")
    .isLength({ max: 200 }).withMessage("Title cannot exceed 200 characters"),
  body("message")
    .trim()
    .notEmpty().withMessage("Message is required"),
  body("type")
    .optional()
    .isIn(["info", "warning", "success", "error", "alert"])
    .withMessage("Invalid notification type"),
  body("targetRole")
    .optional()
    .isIn(["Admin", "HOD", "Faculty", "Student", "All"])
    .withMessage("Invalid target role"),
];

module.exports = { createNotificationValidator };
