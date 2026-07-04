const express = require("express");
const {
  createNotification,
  getNotifications,
  markAsRead,
  deleteNotification,
} = require("../Controller/notificationController");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.use(protect);

router.route("/")
  .get(asyncHandler(getNotifications))
  .post(authorize("admin"), asyncHandler(createNotification));

router.put("/:id/read", asyncHandler(markAsRead));
router.delete("/:id", authorize("admin"), asyncHandler(deleteNotification));

module.exports = router;
