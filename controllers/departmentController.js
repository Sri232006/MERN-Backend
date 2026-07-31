const Department = require("../models/Department");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse, paginatedResponse } = require("../utils/apiResponse");
const { AppError } = require("../middleware/errorHandler");
const { getPaginationParams, buildPaginationMeta } = require("../utils/paginate");

// ── GET /api/departments ───────────────────────────────────────────────────
const getDepartments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const { search, sort = "-createdAt" } = req.query;

  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { code: { $regex: search, $options: "i" } },
    ];
  }

  const [departments, total] = await Promise.all([
    Department.find(filter).sort(sort).skip(skip).limit(limit),
    Department.countDocuments(filter),
  ]);

  return paginatedResponse(
    res,
    departments,
    buildPaginationMeta(page, limit, total),
    "Departments retrieved successfully"
  );
});

// ── GET /api/departments/:id ───────────────────────────────────────────────
const getDepartmentById = asyncHandler(async (req, res, next) => {
  const department = await Department.findById(req.params.id);
  if (!department) {
    return next(new AppError("Department not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, department, "Department retrieved successfully");
});

// ── POST /api/departments ──────────────────────────────────────────────────
const createDepartment = asyncHandler(async (req, res) => {
  const department = await Department.create(req.body);
  return successResponse(res, department, "Department created successfully", 201);
});

// ── PUT /api/departments/:id ───────────────────────────────────────────────
const updateDepartment = asyncHandler(async (req, res, next) => {
  const department = await Department.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  if (!department) {
    return next(new AppError("Department not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, department, "Department updated successfully");
});

// ── DELETE /api/departments/:id ────────────────────────────────────────────
const deleteDepartment = asyncHandler(async (req, res, next) => {
  const department = await Department.findByIdAndDelete(req.params.id);
  if (!department) {
    return next(new AppError("Department not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, {}, "Department deleted successfully");
});

module.exports = {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
