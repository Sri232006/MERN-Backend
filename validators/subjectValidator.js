const { body } = require("express-validator");

const createSubjectValidator = [
  body("code").trim().notEmpty().withMessage("Subject code is required"),
  body("name")
    .trim()
    .notEmpty().withMessage("Subject name is required")
    .isLength({ max: 150 }).withMessage("Name cannot exceed 150 characters"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  body("deptCode").trim().notEmpty().withMessage("Department code is required"),
  body("credits")
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage("Credits must be between 1 and 10"),
  body("type")
    .optional()
    .isIn(["Theory", "Lab", "Elective", "Project"])
    .withMessage("Invalid subject type"),
  body("totalHours")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Total hours must be a non-negative integer"),
  body("syllabusProgress")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Syllabus progress must be between 0 and 100"),
];

const updateSubjectValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage("Name cannot exceed 150 characters"),
  body("credits")
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage("Credits must be between 1 and 10"),
  body("type")
    .optional()
    .isIn(["Theory", "Lab", "Elective", "Project"])
    .withMessage("Invalid subject type"),
  body("syllabusProgress")
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage("Syllabus progress must be between 0 and 100"),
];

module.exports = { createSubjectValidator, updateSubjectValidator };
