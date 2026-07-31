const express = require("express");
const router = express.Router();

const {
  getSummary,
  getSystemStats,
  getCharts,
  getDepartmentReport,
} = require("../controllers/reportController");

const { protect, authorize } = require("../middleware/auth");

router.use(protect);

router.get("/summary",           authorize("Admin", "HOD", "Faculty"), getSummary);
router.get("/system-stats",      authorize("Admin"), getSystemStats);
router.get("/charts",            authorize("Admin", "HOD", "Faculty"), getCharts);
router.get("/department/:deptCode", authorize("Admin", "HOD"), getDepartmentReport);

module.exports = router;
