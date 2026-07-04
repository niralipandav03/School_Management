const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher", required: true },
    class: { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
    section: String,
    subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject" },
    fileUrl: String,
    dueDate: { type: Date, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assignment", assignmentSchema);
