const Student = require("../models/Student");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse, paginatedResponse } = require("../utils/apiResponse");
const { AppError } = require("../middleware/errorHandler");
const { getPaginationParams, buildPaginationMeta } = require("../utils/paginate");

// ── GET /api/students ──────────────────────────────────────────────────────
const getStudents = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const {
    search,
    department,
    deptCode,
    year,
    semester,
    section,
    status,
    feeStatus,
    sort = "-createdAt",
  } = req.query;

  const filter = {};

  if (department) filter.department = { $regex: department, $options: "i" };
  if (deptCode)   filter.deptCode = deptCode.toUpperCase();
  if (year)       filter.year = year;
  if (semester)   filter.semester = semester;
  if (section)    filter.section = section;
  if (status)     filter.status = status;
  if (feeStatus)  filter.feeStatus = feeStatus;

  if (search) {
    filter.$or = [
      { name:       { $regex: search, $options: "i" } },
      { rollNumber: { $regex: search, $options: "i" } },
      { email:      { $regex: search, $options: "i" } },
    ];
  }

  // HOD and Faculty can only view their own department
  if (req.user.role === "HOD" || req.user.role === "Faculty") {
    if (!filter.deptCode && req.user.department) {
      filter.department = { $regex: req.user.department, $options: "i" };
    }
  }

  const [students, total] = await Promise.all([
    Student.find(filter).sort(sort).skip(skip).limit(limit),
    Student.countDocuments(filter),
  ]);

  return paginatedResponse(
    res,
    students,
    buildPaginationMeta(page, limit, total),
    "Students retrieved successfully"
  );
});

// ── GET /api/students/:id ──────────────────────────────────────────────────
const getStudentById = asyncHandler(async (req, res, next) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    return next(new AppError("Student not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, student, "Student retrieved successfully");
});

// ── POST /api/students ─────────────────────────────────────────────────────
const createStudent = asyncHandler(async (req, res) => {
  const student = await Student.create(req.body);
  return successResponse(res, student, "Student created successfully", 201);
});

// ── PUT /api/students/:id ──────────────────────────────────────────────────
const updateStudent = asyncHandler(async (req, res, next) => {
  const student = await Student.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  if (!student) {
    return next(new AppError("Student not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, student, "Student updated successfully");
});

// ── DELETE /api/students/:id ───────────────────────────────────────────────
const deleteStudent = asyncHandler(async (req, res, next) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) {
    return next(new AppError("Student not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, {}, "Student deleted successfully");
});

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
