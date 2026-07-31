const Subject = require("../models/Subject");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse, paginatedResponse } = require("../utils/apiResponse");
const { AppError } = require("../middleware/errorHandler");
const { getPaginationParams, buildPaginationMeta } = require("../utils/paginate");

// ── GET /api/subjects ──────────────────────────────────────────────────────
const getSubjects = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const {
    search,
    department,
    deptCode,
    semester,
    type,
    sort = "-createdAt",
  } = req.query;

  const filter = {};

  if (department) filter.department = { $regex: department, $options: "i" };
  if (deptCode)   filter.deptCode = deptCode.toUpperCase();
  if (semester)   filter.semester = semester;
  if (type)       filter.type = type;

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { code: { $regex: search, $options: "i" } },
    ];
  }

  // Faculty can see only subjects in their department
  if (req.user.role === "Faculty" && req.user.department && !filter.department) {
    filter.department = { $regex: req.user.department, $options: "i" };
  }

  const [subjects, total] = await Promise.all([
    Subject.find(filter).populate("facultyId", "name photo empId").sort(sort).skip(skip).limit(limit),
    Subject.countDocuments(filter),
  ]);

  return paginatedResponse(
    res,
    subjects,
    buildPaginationMeta(page, limit, total),
    "Subjects retrieved successfully"
  );
});

// ── GET /api/subjects/:id ──────────────────────────────────────────────────
const getSubjectById = asyncHandler(async (req, res, next) => {
  const subject = await Subject.findById(req.params.id).populate("facultyId", "name photo empId");
  if (!subject) {
    return next(new AppError("Subject not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, subject, "Subject retrieved successfully");
});

// ── POST /api/subjects ─────────────────────────────────────────────────────
const createSubject = asyncHandler(async (req, res) => {
  const subject = await Subject.create(req.body);
  return successResponse(res, subject, "Subject created successfully", 201);
});

// ── PUT /api/subjects/:id ──────────────────────────────────────────────────
const updateSubject = asyncHandler(async (req, res, next) => {
  const subject = await Subject.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  if (!subject) {
    return next(new AppError("Subject not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, subject, "Subject updated successfully");
});

// ── DELETE /api/subjects/:id ───────────────────────────────────────────────
const deleteSubject = asyncHandler(async (req, res, next) => {
  const subject = await Subject.findByIdAndDelete(req.params.id);
  if (!subject) {
    return next(new AppError("Subject not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, {}, "Subject deleted successfully");
});

module.exports = {
  getSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject,
};
