const { body } = require("express-validator");

const markAttendanceValidator = [
  body("studentId").notEmpty().withMessage("Student ID is required"),
  body("subjectId").notEmpty().withMessage("Subject ID is required"),
  body("date")
    .notEmpty().withMessage("Date is required")
    .isISO8601().withMessage("Date must be a valid ISO 8601 date"),
  body("status")
    .notEmpty().withMessage("Status is required")
    .isIn(["Present", "Absent", "Late", "Excused"])
    .withMessage("Status must be Present, Absent, Late, or Excused"),
];

const updateAttendanceValidator = [
  body("status")
    .optional()
    .isIn(["Present", "Absent", "Late", "Excused"])
    .withMessage("Status must be Present, Absent, Late, or Excused"),
  body("date")
    .optional()
    .isISO8601()
    .withMessage("Date must be a valid ISO 8601 date"),
];

module.exports = { markAttendanceValidator, updateAttendanceValidator };
