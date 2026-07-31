const { body } = require("express-validator");

const createStudentValidator = [
  body("rollNumber").trim().notEmpty().withMessage("Roll number is required"),
  body("name")
    .trim()
    .notEmpty().withMessage("Student name is required")
    .isLength({ max: 100 }).withMessage("Name cannot exceed 100 characters"),
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please provide a valid email"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  body("deptCode").trim().notEmpty().withMessage("Department code is required"),
  body("cgpa")
    .optional()
    .isFloat({ min: 0, max: 10 })
    .withMessage("CGPA must be between 0 and 10"),
  body("attendance")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Attendance must be between 0 and 100"),
  body("feeStatus")
    .optional()
    .isIn(["Paid", "Pending", "Overdue"])
    .withMessage("Invalid fee status"),
  body("status")
    .optional()
    .isIn(["Active", "Inactive", "Graduated", "Suspended"])
    .withMessage("Invalid student status"),
];

const updateStudentValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage("Name cannot exceed 100 characters"),
  body("email")
    .optional()
    .trim()
    .isEmail().withMessage("Please provide a valid email"),
  body("cgpa")
    .optional()
    .isFloat({ min: 0, max: 10 })
    .withMessage("CGPA must be between 0 and 10"),
  body("attendance")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Attendance must be between 0 and 100"),
  body("feeStatus")
    .optional()
    .isIn(["Paid", "Pending", "Overdue"])
    .withMessage("Invalid fee status"),
  body("status")
    .optional()
    .isIn(["Active", "Inactive", "Graduated", "Suspended"])
    .withMessage("Invalid student status"),
];

module.exports = { createStudentValidator, updateStudentValidator };
