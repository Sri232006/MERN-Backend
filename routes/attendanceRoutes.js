const express = require("express");
const router = express.Router();

const {
  getAttendance,
  markAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendanceSummary,
  getMonthlyAttendance,
} = require("../controllers/attendanceController");

const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  markAttendanceValidator,
  updateAttendanceValidator,
} = require("../validators/attendanceValidator");

router.use(protect);

// Analytics sub-routes (before /:id to avoid conflicts)
router.get("/summary", authorize("Admin", "HOD", "Faculty"), getAttendanceSummary);
router.get("/monthly", authorize("Admin", "HOD", "Faculty"), getMonthlyAttendance);

router
  .route("/")
  .get(getAttendance)
  .post(authorize("Admin", "HOD", "Faculty"), markAttendanceValidator, validate, markAttendance);

router
  .route("/:id")
  .put(authorize("Admin", "HOD", "Faculty"), updateAttendanceValidator, validate, updateAttendance)
  .delete(authorize("Admin", "HOD"), deleteAttendance);

module.exports = router;
