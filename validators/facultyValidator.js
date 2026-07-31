const { body } = require("express-validator");

const createFacultyValidator = [
  body("empId").trim().notEmpty().withMessage("Employee ID is required"),
  body("name")
    .trim()
    .notEmpty().withMessage("Faculty name is required")
    .isLength({ max: 100 }).withMessage("Name cannot exceed 100 characters"),
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please provide a valid email"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  body("deptCode").trim().notEmpty().withMessage("Department code is required"),
  body("experience")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Experience must be a non-negative integer"),
  body("attendance")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Attendance must be between 0 and 100"),
  body("status")
    .optional()
    .isIn(["Active", "Inactive", "On Leave"])
    .withMessage("Invalid faculty status"),
];

const updateFacultyValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage("Name cannot exceed 100 characters"),
  body("email")
    .optional()
    .trim()
    .isEmail().withMessage("Please provide a valid email"),
  body("experience")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Experience must be a non-negative integer"),
  body("attendance")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Attendance must be between 0 and 100"),
  body("status")
    .optional()
    .isIn(["Active", "Inactive", "On Leave"])
    .withMessage("Invalid faculty status"),
];

module.exports = { createFacultyValidator, updateFacultyValidator };
