const Faculty = require("../models/Faculty");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse, paginatedResponse } = require("../utils/apiResponse");
const { AppError } = require("../middleware/errorHandler");
const { getPaginationParams, buildPaginationMeta } = require("../utils/paginate");

// ── GET /api/faculty ───────────────────────────────────────────────────────
const getFaculty = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const {
    search,
    department,
    deptCode,
    designation,
    status,
    sort = "-createdAt",
  } = req.query;

  const filter = {};

  if (department)   filter.department = { $regex: department, $options: "i" };
  if (deptCode)     filter.deptCode = deptCode.toUpperCase();
  if (designation)  filter.designation = { $regex: designation, $options: "i" };
  if (status)       filter.status = status;

  if (search) {
    filter.$or = [
      { name:  { $regex: search, $options: "i" } },
      { empId: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  // HOD can only view their own department
  if (req.user.role === "HOD" && req.user.department) {
    if (!filter.department) {
      filter.department = { $regex: req.user.department, $options: "i" };
    }
  }

  const [faculty, total] = await Promise.all([
    Faculty.find(filter).sort(sort).skip(skip).limit(limit),
    Faculty.countDocuments(filter),
  ]);

  return paginatedResponse(
    res,
    faculty,
    buildPaginationMeta(page, limit, total),
    "Faculty retrieved successfully"
  );
});

// ── GET /api/faculty/:id ───────────────────────────────────────────────────
const getFacultyById = asyncHandler(async (req, res, next) => {
  const faculty = await Faculty.findById(req.params.id);
  if (!faculty) {
    return next(new AppError("Faculty member not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, faculty, "Faculty retrieved successfully");
});

// ── POST /api/faculty ──────────────────────────────────────────────────────
const createFaculty = asyncHandler(async (req, res) => {
  const faculty = await Faculty.create(req.body);
  return successResponse(res, faculty, "Faculty created successfully", 201);
});

// ── PUT /api/faculty/:id ───────────────────────────────────────────────────
const updateFaculty = asyncHandler(async (req, res, next) => {
  const faculty = await Faculty.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  if (!faculty) {
    return next(new AppError("Faculty member not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, faculty, "Faculty updated successfully");
});

// ── DELETE /api/faculty/:id ────────────────────────────────────────────────
const deleteFaculty = asyncHandler(async (req, res, next) => {
  const faculty = await Faculty.findByIdAndDelete(req.params.id);
  if (!faculty) {
    return next(new AppError("Faculty member not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, {}, "Faculty deleted successfully");
});

module.exports = {
  getFaculty,
  getFacultyById,
  createFaculty,
  updateFaculty,
  deleteFaculty,
};
