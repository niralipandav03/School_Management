const Notification = require("../models/Notification");

const createNotification = async (req, res) => {
  const notification = await Notification.create({
    ...req.body,
    sentBy: req.user._id,
  });
  res.status(201).json({ success: true, data: notification });
};

const getNotifications = async (req, res) => {
  const filter = {};
  if (req.query.type) filter.type = req.query.type;
  if (req.query.targetRole) filter.targetRole = req.query.targetRole;

  const notifications = await Notification.find(filter)
    .populate("sentBy", "name role")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: notifications });
};

const markAsRead = async (req, res) => {
  const notification = await Notification.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { isRead: req.user._id } },
    { new: true }
  );
  res.json({ success: true, data: notification });
};

const deleteNotification = async (req, res) => {
  await Notification.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Notification deleted" });
};

module.exports = { createNotification, getNotifications, markAsRead, deleteNotification };
