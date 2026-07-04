const mongoose = require("mongoose");

const examSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject" },
    class: { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
    section: String,
    examDate: { type: Date, required: true },
    maxMarks: { type: Number, required: true, default: 100 },
    passingMarks: { type: Number, default: 40 },
    examType: {
      type: String,
      enum: ["midterm", "final", "unit_test", "practical"],
      default: "unit_test",
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Exam", examSchema);
