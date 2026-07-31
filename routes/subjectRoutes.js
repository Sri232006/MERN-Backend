const express = require("express");
const router = express.Router();

const {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
} = require("../controllers/subjectController");

const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  createSubjectValidator,
  updateSubjectValidator,
} = require("../validators/subjectValidator");

router.use(protect);

router
  .route("/")
  .get(getSubjects)
  .post(authorize("Admin", "HOD"), createSubjectValidator, validate, createSubject);

router
  .route("/:id")
  .get(getSubjectById)
  .put(authorize("Admin", "HOD", "Faculty"), updateSubjectValidator, validate, updateSubject)
  .delete(authorize("Admin", "HOD"), deleteSubject);

module.exports = router;
