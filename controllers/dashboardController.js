const Student = require("../models/Student");
const Faculty = require("../models/Faculty");
const Department = require("../models/Department");
const Subject = require("../models/Subject");
const Attendance = require("../models/Attendance");
const Notification = require("../models/Notification");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/apiResponse");
const { AppError } = require("../middleware/errorHandler");

// ── GET /api/dashboard/admin ───────────────────────────────────────────────
const getAdminDashboard = asyncHandler(async (req, res) => {
  const [
    totalStudents,
    totalFaculty,
    totalDepartments,
    totalSubjects,
    activeStudents,
    activeFaculty,
    recentNotifications,
  ] = await Promise.all([
    Student.countDocuments(),
    Faculty.countDocuments(),
    Department.countDocuments(),
    Subject.countDocuments(),
    Student.countDocuments({ status: "Active" }),
    Faculty.countDocuments({ status: "Active" }),
    Notification.find({ $or: [{ targetRole: "Admin" }, { targetRole: "All" }] })
      .sort("-createdAt")
      .limit(5),
  ]);

  // Avg CGPA + attendance
  const [cgpaAgg, attAgg] = await Promise.all([
    Student.aggregate([{ $group: { _id: null, avg: { $avg: "$cgpa" } } }]),
    Student.aggregate([{ $group: { _id: null, avg: { $avg: "$attendance" } } }]),
  ]);

  // Department-wise student count for quick chart
  const deptBreakdown = await Student.aggregate([
    { $group: { _id: "$deptCode", name: { $first: "$department" }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  // Recent students (last 5 joined)
  const recentStudents = await Student.find()
    .sort("-createdAt")
    .limit(5)
    .select("name rollNumber department photo status createdAt");

  // Recent faculty (last 5 joined)
  const recentFaculty = await Faculty.find()
    .sort("-createdAt")
    .limit(5)
    .select("name empId department photo designation createdAt");

  // Fee status stats
  const feeStats = await Student.aggregate([
    { $group: { _id: "$feeStatus", count: { $sum: 1 } } },
  ]);

  return successResponse(
    res,
    {
      stats: {
        totalStudents,
        totalFaculty,
        totalDepartments,
        totalSubjects,
        activeStudents,
        activeFaculty,
        avgCgpa:        cgpaAgg[0]?.avg ? parseFloat(cgpaAgg[0].avg.toFixed(2)) : 0,
        avgAttendance:  attAgg[0]?.avg  ? parseFloat(attAgg[0].avg.toFixed(1))  : 0,
      },
      deptBreakdown,
      recentStudents,
      recentFaculty,
      feeStats,
      recentNotifications,
    },
    "Admin dashboard data retrieved successfully"
  );
});

// ── GET /api/dashboard/hod ─────────────────────────────────────────────────
const getHodDashboard = asyncHandler(async (req, res, next) => {
  const deptName = req.user.department;
  if (!deptName) {
    return next(new AppError("HOD department not set on user profile.", 400, "VALIDATION_ERROR"));
  }

  const deptFilter = { department: { $regex: deptName, $options: "i" } };

  const [
    totalStudents,
    totalFaculty,
    totalSubjects,
    department,
    notifications,
  ] = await Promise.all([
    Student.countDocuments(deptFilter),
    Faculty.countDocuments(deptFilter),
    Subject.countDocuments(deptFilter),
    Department.findOne({ name: { $regex: deptName, $options: "i" } }),
    Notification.find({
      $or: [{ targetRole: "HOD" }, { targetRole: "All" }],
    }).sort("-createdAt").limit(5),
  ]);

  const [cgpaAgg, attAgg] = await Promise.all([
    Student.aggregate([
      { $match: deptFilter },
      { $group: { _id: null, avg: { $avg: "$cgpa" } } },
    ]),
    Student.aggregate([
      { $match: deptFilter },
      { $group: { _id: null, avg: { $avg: "$attendance" } } },
    ]),
  ]);

  // Year-wise student breakdown
  const yearBreakdown = await Student.aggregate([
    { $match: deptFilter },
    { $group: { _id: "$year", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  // Fee status for department
  const feeStats = await Student.aggregate([
    { $match: deptFilter },
    { $group: { _id: "$feeStatus", count: { $sum: 1 } } },
  ]);

  const recentStudents = await Student.find(deptFilter)
    .sort("-createdAt")
    .limit(5)
    .select("name rollNumber year section photo status attendance cgpa");

  const recentFaculty = await Faculty.find(deptFilter)
    .sort("-createdAt")
    .limit(5)
    .select("name empId designation photo status attendance");

  return successResponse(
    res,
    {
      department,
      stats: {
        totalStudents,
        totalFaculty,
        totalSubjects,
        avgCgpa:       cgpaAgg[0]?.avg ? parseFloat(cgpaAgg[0].avg.toFixed(2)) : 0,
        avgAttendance: attAgg[0]?.avg  ? parseFloat(attAgg[0].avg.toFixed(1))  : 0,
      },
      yearBreakdown,
      feeStats,
      recentStudents,
      recentFaculty,
      notifications,
    },
    "HOD dashboard data retrieved successfully"
  );
});

// ── GET /api/dashboard/faculty ─────────────────────────────────────────────
const getFacultyDashboard = asyncHandler(async (req, res, next) => {
  // Find the Faculty record that matches the logged-in user's email
  const facultyRecord = await Faculty.findOne({ email: req.user.email });

  const deptFilter = req.user.department
    ? { department: { $regex: req.user.department, $options: "i" } }
    : {};

  // Subjects assigned to this faculty
  const mySubjects = facultyRecord
    ? await Subject.find({ facultyId: facultyRecord._id })
    : await Subject.find(deptFilter).limit(10);

  const subjectIds = mySubjects.map((s) => s._id);

  // Attendance stats for faculty's subjects
  const attStats = await Attendance.aggregate([
    { $match: { subjectId: { $in: subjectIds } } },
    {
      $group: {
        _id: "$subjectId",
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

  const [totalStudents, notifications] = await Promise.all([
    Student.countDocuments(deptFilter),
    Notification.find({
      $or: [{ targetRole: "Faculty" }, { targetRole: "All" }],
    }).sort("-createdAt").limit(5),
  ]);

  // Recent students in department
  const recentStudents = await Student.find(deptFilter)
    .sort("-createdAt")
    .limit(8)
    .select("name rollNumber year section photo status attendance cgpa");

  return successResponse(
    res,
    {
      facultyProfile: facultyRecord,
      stats: {
        totalSubjects:  mySubjects.length,
        totalStudents,
      },
      mySubjects,
      attendanceStats: attStats,
      recentStudents,
      notifications,
    },
    "Faculty dashboard data retrieved successfully"
  );
});

// ── GET /api/dashboard/student ─────────────────────────────────────────────
const getStudentDashboard = asyncHandler(async (req, res, next) => {
  // Find student record by email
  const studentRecord = await Student.findOne({ email: req.user.email });
  if (!studentRecord) {
    return next(new AppError("Student record not found for this account.", 404, "NOT_FOUND"));
  }

  // Subjects in student's department + semester
  const subjects = await Subject.find({
    deptCode: studentRecord.deptCode,
    semester: studentRecord.semester,
  });

  const subjectIds = subjects.map((s) => s._id);

  // Attendance per subject for this student
  const attendanceRecords = await Attendance.find({
    studentId: studentRecord._id,
    subjectId: { $in: subjectIds },
  });

  // Compute per-subject attendance %
  const attendanceBySubject = subjects.map((subj) => {
    const records = attendanceRecords.filter(
      (r) => r.subjectId.toString() === subj._id.toString()
    );
    const total   = records.length;
    const present = records.filter((r) => r.status === "Present").length;
    const pct     = total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 0;
    return {
      subjectId:   subj._id,
      subjectName: subj.name,
      subjectCode: subj.code,
      credits:     subj.credits,
      total,
      present,
      absent:      total - present,
      percentage:  pct,
    };
  });

  // Overall attendance
  const totalClasses  = attendanceRecords.length;
  const totalPresent  = attendanceRecords.filter((r) => r.status === "Present").length;
  const overallAttPct = totalClasses > 0
    ? parseFloat(((totalPresent / totalClasses) * 100).toFixed(1))
    : 0;

  const notifications = await Notification.find({
    $or: [{ targetRole: "Student" }, { targetRole: "All" }, { targetUserId: req.user._id }],
  }).sort("-createdAt").limit(5);

  return successResponse(
    res,
    {
      studentProfile: studentRecord,
      stats: {
        cgpa:              studentRecord.cgpa,
        overallAttendance: overallAttPct,
        creditsCompleted:  studentRecord.creditsCompleted,
        totalSubjects:     subjects.length,
        feeStatus:         studentRecord.feeStatus,
      },
      subjects,
      attendanceBySubject,
      notifications,
    },
    "Student dashboard data retrieved successfully"
  );
});

module.exports = {
  getAdminDashboard,
  getHodDashboard,
  getFacultyDashboard,
  getStudentDashboard,
};
