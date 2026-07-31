const express = require("express");
const router = express.Router();

const {
  getNotifications,
  createNotification,
  updateNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { createNotificationValidator } = require("../validators/notificationValidator");

router.use(protect);

// Must come before /:id routes
router.patch("/mark-all-read", markAllAsRead);

router
  .route("/")
  .get(getNotifications)
  .post(authorize("Admin", "HOD"), createNotificationValidator, validate, createNotification);

router
  .route("/:id")
  .put(authorize("Admin", "HOD"), updateNotification)
  .patch(markAsRead)
  .delete(authorize("Admin", "HOD"), deleteNotification);

module.exports = router;
