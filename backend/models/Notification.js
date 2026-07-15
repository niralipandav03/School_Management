const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["general", "exam", "fee", "holiday", "urgent"],
      default: "general",
    },
    targetRole: {
      type: String,
      enum: ["all", "admin", "teacher", "student", "parent"],
      default: "all",
    },
    targetClass: { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
    targetSection: String,
    sentBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    isRead: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
