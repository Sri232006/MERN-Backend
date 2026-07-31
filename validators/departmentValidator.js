const { body } = require("express-validator");

const createDepartmentValidator = [
  body("code")
    .trim()
    .notEmpty().withMessage("Department code is required")
    .isLength({ max: 10 }).withMessage("Code cannot exceed 10 characters"),
  body("name")
    .trim()
    .notEmpty().withMessage("Department name is required")
    .isLength({ max: 150 }).withMessage("Name cannot exceed 150 characters"),
  body("establishedYear")
    .optional()
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage("Established year must be a valid year"),
  body("passRate")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Pass rate must be between 0 and 100"),
  body("avgAttendance")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Average attendance must be between 0 and 100"),
];

const updateDepartmentValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage("Name cannot exceed 150 characters"),
  body("establishedYear")
    .optional()
    .isInt({ min: 1900, max: new Date().getFullYear() })
    .withMessage("Established year must be a valid year"),
  body("passRate")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Pass rate must be between 0 and 100"),
  body("avgAttendance")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Average attendance must be between 0 and 100"),
];

module.exports = { createDepartmentValidator, updateDepartmentValidator };
