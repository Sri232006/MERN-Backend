const express = require("express");
const router = express.Router();

const {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");

const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  createStudentValidator,
  updateStudentValidator,
} = require("../validators/studentValidator");

router.use(protect);

router
  .route("/")
  .get(authorize("Admin", "HOD", "Faculty"), getStudents)
  .post(authorize("Admin", "HOD"), createStudentValidator, validate, createStudent);

router
  .route("/:id")
  .get(authorize("Admin", "HOD", "Faculty", "Student"), getStudentById)
  .put(authorize("Admin", "HOD"), updateStudentValidator, validate, updateStudent)
  .delete(authorize("Admin"), deleteStudent);

module.exports = router;
