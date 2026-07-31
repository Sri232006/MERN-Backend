const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse, paginatedResponse } = require("../utils/apiResponse");
const { AppError } = require("../middleware/errorHandler");
const { getPaginationParams, buildPaginationMeta } = require("../utils/paginate");

// ── GET /api/notifications ─────────────────────────────────────────────────
// Returns notifications targeted to the authenticated user's role
const getNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPaginationParams(req.query);
  const { read, sort = "-createdAt" } = req.query;

  const filter = {
    $or: [
      { targetRole: req.user.role },
      { targetRole: "All" },
      { targetUserId: req.user._id },
    ],
  };

  if (read !== undefined) filter.read = read === "true";

  const [notifications, total] = await Promise.all([
    Notification.find(filter).sort(sort).skip(skip).limit(limit),
    Notification.countDocuments(filter),
  ]);

  const unreadCount = await Notification.countDocuments({ ...filter, read: false });

  return res.status(200).json({
    success: true,
    data: notifications,
    unreadCount,
    pagination: buildPaginationMeta(page, limit, total),
    message: "Notifications retrieved successfully",
  });
});

// ── POST /api/notifications ────────────────────────────────────────────────
const createNotification = asyncHandler(async (req, res) => {
  const notification = await Notification.create({
    ...req.body,
    createdBy: req.user._id,
  });
  return successResponse(res, notification, "Notification created successfully", 201);
});

// ── PUT /api/notifications/:id ─────────────────────────────────────────────
const updateNotification = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  if (!notification) {
    return next(new AppError("Notification not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, notification, "Notification updated successfully");
});

// ── PATCH /api/notifications/:id/read ─────────────────────────────────────
const markAsRead = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findByIdAndUpdate(
    req.params.id,
    { read: true },
    { new: true }
  );
  if (!notification) {
    return next(new AppError("Notification not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, notification, "Notification marked as read");
});

// ── PATCH /api/notifications/mark-all-read ─────────────────────────────────
const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    {
      $or: [
        { targetRole: req.user.role },
        { targetRole: "All" },
        { targetUserId: req.user._id },
      ],
      read: false,
    },
    { read: true }
  );
  return successResponse(res, {}, "All notifications marked as read");
});

// ── DELETE /api/notifications/:id ─────────────────────────────────────────
const deleteNotification = asyncHandler(async (req, res, next) => {
  const notification = await Notification.findByIdAndDelete(req.params.id);
  if (!notification) {
    return next(new AppError("Notification not found.", 404, "NOT_FOUND"));
  }
  return successResponse(res, {}, "Notification deleted successfully");
});

module.exports = {
  getNotifications,
  createNotification,
  updateNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};
