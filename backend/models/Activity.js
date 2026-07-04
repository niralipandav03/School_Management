const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    entity: String,
    entityId: mongoose.Schema.Types.ObjectId,
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    details: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Activity", activitySchema);
