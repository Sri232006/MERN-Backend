const express = require("express");
const router = express.Router();

const {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} = require("../controllers/departmentController");

const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  createDepartmentValidator,
  updateDepartmentValidator,
} = require("../validators/departmentValidator");

router.use(protect); // All department routes require authentication

router
  .route("/")
  .get(getDepartments)                                            // Admin, HOD, Faculty, Student
  .post(authorize("Admin"), createDepartmentValidator, validate, createDepartment); // Admin only

router
  .route("/:id")
  .get(getDepartmentById)                                         // All roles
  .put(authorize("Admin", "HOD"), updateDepartmentValidator, validate, updateDepartment)
  .delete(authorize("Admin"), deleteDepartment);                  // Admin only

module.exports = router;
