const express = require("express");
const router = express.Router();

const {
  getFaculty,
  getFacultyById,
  createFaculty,
  updateFaculty,
  deleteFaculty,
} = require("../controllers/facultyController");

const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  createFacultyValidator,
  updateFacultyValidator,
} = require("../validators/facultyValidator");

router.use(protect);

router
  .route("/")
  .get(authorize("Admin", "HOD", "Faculty", "Student"), getFaculty)
  .post(authorize("Admin", "HOD"), createFacultyValidator, validate, createFaculty);

router
  .route("/:id")
  .get(authorize("Admin", "HOD", "Faculty", "Student"), getFacultyById)
  .put(authorize("Admin", "HOD"), updateFacultyValidator, validate, updateFaculty)
  .delete(authorize("Admin"), deleteFaculty);

module.exports = router;
