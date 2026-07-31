const Student = require("../models/Student");
const Faculty = require("../models/Faculty");
const Department = require("../models/Department");
const Subject = require("../models/Subject");
const Attendance = require("../models/Attendance");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/apiResponse");

// ── GET /api/reports/summary ───────────────────────────────────────────────
// Top-level system stats card data (used by Admin dashboard)
const getSummary = asyncHandler(async (req, res) => {
  const [
    totalStudents,
    totalFaculty,
    totalDepartments,
    totalSubjects,
    activeStudents,
    activeFaculty,
  ] = await Promise.all([
    Student.countDocuments(),
    Faculty.countDocuments(),
    Department.countDocuments(),
    Subject.countDocuments(),
    Student.countDocuments({ status: "Active" }),
    Faculty.countDocuments({ status: "Active" }),
  ]);

  // Average CGPA across all students
  const cgpaAgg = await Student.aggregate([
    { $group: { _id: null, avgCgpa: { $avg: "$cgpa" } } },
  ]);
  const avgCgpa = cgpaAgg[0]?.avgCgpa
    ? parseFloat(cgpaAgg[0].avgCgpa.toFixed(2))
    : 0;

  // Average attendance
  const attAgg = await Student.aggregate([
    { $group: { _id: null, avgAtt: { $avg: "$attendance" } } },
  ]);
  const avgAttendance = attAgg[0]?.avgAtt
    ? parseFloat(attAgg[0].avgAtt.toFixed(1))
    : 0;

  return successResponse(
    res,
    {
      totalStudents,
      totalFaculty,
      totalDepartments,
      totalSubjects,
      activeStudents,
      activeFaculty,
      avgCgpa,
      avgAttendance,
    },
    "Summary retrieved successfully"
  );
});

// ── GET /api/reports/system-stats ──────────────────────────────────────────
const getSystemStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalStudents,
    totalFaculty,
    totalDepartments,
    totalSubjects,
    totalAttendanceRecords,
    totalNotifications,
  ] = await Promise.all([
    User.countDocuments(),
    Student.countDocuments(),
    Faculty.countDocuments(),
    Department.countDocuments(),
    Subject.countDocuments(),
    Attendance.countDocuments(),
    require("../models/Notification").countDocuments(),
  ]);

  return successResponse(
    res,
    {
      totalUsers,
      totalStudents,
      totalFaculty,
      totalDepartments,
      totalSubjects,
      totalAttendanceRecords,
      totalNotifications,
    },
    "System stats retrieved successfully"
  );
});

// ── GET /api/reports/charts ────────────────────────────────────────────────
// Returns all chart data the frontend expects
const getCharts = asyncHandler(async (req, res) => {
  const { year = new Date().getFullYear() } = req.query;

  // 1. Monthly attendance overview per department
  const attendanceRaw = await Attendance.aggregate([
    { $match: { year: parseInt(year) } },
    {
      $group: {
        _id: { month: "$month", deptCode: "$deptCode" },
        total:   { $sum: 1 },
        present: { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } },
      },
    },
    {
      $addFields: {
        pct: {
          $round: [
            { $multiply: [{ $divide: ["$present", { $max: ["$total", 1] }] }, 100] },
            1,
          ],
        },
      },
    },
  ]);

  const monthOrder = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const attMap = {};
  attendanceRaw.forEach(({ _id, pct }) => {
    if (!attMap[_id.month]) attMap[_id.month] = { month: _id.month };
    attMap[_id.month][_id.deptCode] = pct;
  });
  const attendanceOverview = monthOrder.filter((m) => attMap[m]).map((m) => attMap[m]);

  // 2. Department distribution (student count per dept)
  const deptDist = await Student.aggregate([
    { $group: { _id: "$deptCode", name: { $first: "$department" }, value: { $sum: 1 } } },
    { $project: { _id: 0, name: "$_id", fullName: "$name", value: 1 } },
    { $sort: { value: -1 } },
  ]);

  // 3. Academic performance (avg CGPA per department)
  const academicPerf = await Student.aggregate([
    {
      $group: {
        _id: "$deptCode",
        department: { $first: "$department" },
        avgCgpa:     { $avg: "$cgpa" },
        avgAtt:      { $avg: "$attendance" },
        count:       { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        deptCode: "$_id",
        department: 1,
        avgCgpa: { $round: ["$avgCgpa", 2] },
        avgAttendance: { $round: ["$avgAtt", 1] },
        studentCount: "$count",
      },
    },
    { $sort: { avgCgpa: -1 } },
  ]);

  // 4. Fee status distribution
  const feeStatus = await Student.aggregate([
    { $group: { _id: "$feeStatus", count: { $sum: 1 } } },
    { $project: { _id: 0, status: "$_id", count: 1 } },
  ]);

  // 5. Student status breakdown
  const studentStatus = await Student.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $project: { _id: 0, status: "$_id", count: 1 } },
  ]);

  // 6. Faculty designation breakdown
  const facultyDesignation = await Faculty.aggregate([
    { $group: { _id: "$designation", count: { $sum: 1 } } },
    { $project: { _id: 0, designation: "$_id", count: 1 } },
    { $sort: { count: -1 } },
  ]);

  // 7. Subject type distribution
  const subjectTypes = await Subject.aggregate([
    { $group: { _id: "$type", count: { $sum: 1 } } },
    { $project: { _id: 0, type: "$_id", count: 1 } },
  ]);

  return successResponse(
    res,
    {
      attendanceOverview,
      departmentDistribution: deptDist,
      academicPerformance: academicPerf,
      feeStatusDistribution: feeStatus,
      studentStatusBreakdown: studentStatus,
      facultyDesignationBreakdown: facultyDesignation,
      subjectTypeDistribution: subjectTypes,
    },
    "Chart data retrieved successfully"
  );
});

// ── GET /api/reports/department/:deptCode ──────────────────────────────────
// Department-level report for HOD dashboard
const getDepartmentReport = asyncHandler(async (req, res) => {
  const { deptCode } = req.params;
  const CODE = deptCode.toUpperCase();

  const [students, faculty, subjects, dept] = await Promise.all([
    Student.find({ deptCode: CODE }),
    Faculty.find({ deptCode: CODE }),
    Subject.find({ deptCode: CODE }),
    Department.findOne({ code: CODE }),
  ]);

  const totalStudents = students.length;
  const totalFaculty = faculty.length;
  const totalSubjects = subjects.length;

  const avgCgpa = totalStudents
    ? parseFloat((students.reduce((s, st) => s + (st.cgpa || 0), 0) / totalStudents).toFixed(2))
    : 0;

  const avgAttendance = totalStudents
    ? parseFloat((students.reduce((s, st) => s + (st.attendance || 0), 0) / totalStudents).toFixed(1))
    : 0;

  const feeBreakdown = students.reduce((acc, st) => {
    acc[st.feeStatus] = (acc[st.feeStatus] || 0) + 1;
    return acc;
  }, {});

  const statusBreakdown = students.reduce((acc, st) => {
    acc[st.status] = (acc[st.status] || 0) + 1;
    return acc;
  }, {});

  return successResponse(
    res,
    {
      department: dept,
      totalStudents,
      totalFaculty,
      totalSubjects,
      avgCgpa,
      avgAttendance,
      feeBreakdown,
      statusBreakdown,
      students,
      faculty,
      subjects,
    },
    "Department report retrieved successfully"
  );
});

module.exports = {
  getSummary,
  getSystemStats,
  getCharts,
  getDepartmentReport,
};
