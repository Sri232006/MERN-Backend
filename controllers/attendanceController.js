const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const Subject = require("../models/Subject");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse, paginatedResponse } = require("../utils/apiResponse");
const { AppError } = require("../middleware/errorHandler");
const { getPaginationParams, buildPaginationMeta } = require("../utils/paginate");

// ── GET /api/attendance ────────────────────────────────────────────────────
const getAttendance = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const {
    studentId,
    subjectId,
    department,
    deptCode,
    status,
    date,
    month,
    year,
    semester,
    section,
    sort = "-date",
  } = req.query;

  const filter = {};

  if (studentId)   filter.studentId = studentId;
  if (subjectId)   filter.subjectId = subjectId;
  if (department)  filter.department = { $regex: department, $options: "i" };
  if (deptCode)    filter.deptCode = deptCode.toUpperCase();
  if (status)      filter.status = status;
  if (month)       filter.month = month;
  if (year)        filter.year = parseInt(year);
  if (semester)    filter.semester = semester;
  if (section)     filter.section = section;
  if (date) {
    const d = new Date(date);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    filter.date = { $gte: d, $lt: next };
  }

  // Students can only see their own attendance
  if (req.user.role === "Student") {
    const student = await Student.findOne({ email: req.user.email });
    if (student) filter.studentId = student._id;
  }

  // Faculty scoped to their department
  if (req.user.role === "Faculty" && req.user.department && !filter.department) {
    filter.department = { $regex: req.user.department, $options: "i" };
  }

  const [records, total] = await Promise.all([
    Attendance.find(filter)
      .populate("studentId", "name rollNumber photo")
      .populate("subjectId", "name code")
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Attendance.countDocuments(filter),
  ]);

  return paginatedResponse(
    res,
    records,
    buildPaginationMeta(page, limit, total),
    "Attendance records retrieved successfully"
  );
});

// ── POST /api/attendance ───────────────────────────────────────────────────
const markAttendance = asyncHandler(async (req, res, next) => {
  const { studentId, subjectId, date, status, remarks, section, semester } = req.body;

  // Enrich with student and subject metadata
  const [student, subject] = await Promise.all([
    Student.findById(studentId),
    Subject.findById(subjectId),
  ]);

  if (!student) return next(new AppError("Student not found.", 404, "NOT_FOUND"));
  if (!subject) return next(new AppError("Subject not found.", 404, "NOT_FOUND"));

  const attendanceDate = new Date(date);
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  // Prevent duplicate attendance for same student+subject+date
  const existing = await Attendance.findOne({
    studentId,
    subjectId,
    date: {
      $gte: new Date(attendanceDate.toDateString()),
      $lt: new Date(new Date(attendanceDate.toDateString()).getTime() + 86400000),
    },
  });

  if (existing) {
    return next(
      new AppError(
        "Attendance already marked for this student and subject on this date.",
        409,
        "DUPLICATE_KEY"
      )
    );
  }

  const record = await Attendance.create({
    studentId,
    subjectId,
    date: attendanceDate,
    status,
    remarks: remarks || "",
    section: section || student.section,
    semester: semester || student.semester,
    studentName: student.name,
    rollNumber: student.rollNumber,
    subjectName: subject.name,
    subjectCode: subject.code,
    department: student.department,
    deptCode: student.deptCode,
    month: monthNames[attendanceDate.getMonth()],
    year: attendanceDate.getFullYear(),
    facultyName: req.user.role === "Faculty" ? req.user.name : subject.facultyName,
  });

  return successResponse(res, record, "Attendance marked successfully", 201);
});

// ── PUT /api/attendance/:id ────────────────────────────────────────────────
const updateAttendance = asyncHandler(async (req, res, next) => {
  const record = await Attendance.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  if (!record) {
    return next(new AppError("Attendance record not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, record, "Attendance updated successfully");
});

// ── DELETE /api/attendance/:id ─────────────────────────────────────────────
const deleteAttendance = asyncHandler(async (req, res, next) => {
  const record = await Attendance.findByIdAndDelete(req.params.id);
  if (!record) {
    return next(new AppError("Attendance record not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, {}, "Attendance record deleted successfully");
});

// ── GET /api/attendance/summary ────────────────────────────────────────────
// Returns per-student or per-subject aggregated attendance percentages
const getAttendanceSummary = asyncHandler(async (req, res) => {
  const { department, deptCode, subjectId, semester } = req.query;

  const matchStage = {};
  if (department) matchStage.department = { $regex: department, $options: "i" };
  if (deptCode)   matchStage.deptCode = deptCode.toUpperCase();
  if (subjectId)  matchStage.subjectId = new (require("mongoose")).Types.ObjectId(subjectId);
  if (semester)   matchStage.semester = semester;

  const summary = await Attendance.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: "$studentId",
        studentName:  { $first: "$studentName" },
        rollNumber:   { $first: "$rollNumber" },
        department:   { $first: "$department" },
        total:        { $sum: 1 },
        present:      { $sum: { $cond: [{ $eq: ["$status", "Present"] }, 1, 0] } },
        absent:       { $sum: { $cond: [{ $eq: ["$status", "Absent"] }, 1, 0] } },
        late:         { $sum: { $cond: [{ $eq: ["$status", "Late"] }, 1, 0] } },
      },
    },
    {
      $addFields: {
        attendancePercentage: {
          $round: [
            { $multiply: [{ $divide: ["$present", { $max: ["$total", 1] }] }, 100] },
            2,
          ],
        },
      },
    },
    { $sort: { attendancePercentage: -1 } },
  ]);

  return successResponse(res, summary, "Attendance summary retrieved successfully");
});

// ── GET /api/attendance/monthly ────────────────────────────────────────────
// Returns monthly attendance grouped by department — feeds the frontend chart
const getMonthlyAttendance = asyncHandler(async (req, res) => {
  const { year = new Date().getFullYear() } = req.query;

  const data = await Attendance.aggregate([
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
        percentage: {
          $round: [
            { $multiply: [{ $divide: ["$present", { $max: ["$total", 1] }] }, 100] },
            1,
          ],
        },
      },
    },
    { $sort: { "_id.month": 1 } },
  ]);

  // Pivot: [{month, CSE: 93, ECE: 90, ...}]
  const monthOrder = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const pivoted = {};

  data.forEach(({ _id, percentage }) => {
    if (!pivoted[_id.month]) pivoted[_id.month] = { month: _id.month };
    pivoted[_id.month][_id.deptCode] = percentage;
  });

  const result = monthOrder
    .filter((m) => pivoted[m])
    .map((m) => pivoted[m]);

  return successResponse(res, result, "Monthly attendance retrieved successfully");
});

module.exports = {
  getAttendance,
  markAttendance,
  updateAttendance,
  deleteAttendance,
  getAttendanceSummary,
  getMonthlyAttendance,
};
