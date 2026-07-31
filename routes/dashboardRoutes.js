const express = require("express");
const router = express.Router();

const {
  getAdminDashboard,
  getHodDashboard,
  getFacultyDashboard,
  getStudentDashboard,
} = require("../controllers/dashboardController");

const { protect, authorize } = require("../middleware/auth");

router.use(protect);

router.get("/admin",   authorize("Admin"),   getAdminDashboard);
router.get("/hod",     authorize("HOD"),     getHodDashboard);
router.get("/faculty", authorize("Faculty"), getFacultyDashboard);
router.get("/student", authorize("Student"), getStudentDashboard);

module.exports = router;
