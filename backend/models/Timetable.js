const mongoose = require("mongoose");

const periodSchema = new mongoose.Schema({
  periodNumber: { type: Number, required: true },
  startTime: String,
  endTime: String,
  subjectName: String,
  teacherName: String,
  subject: { type: mongoose.Schema.Types.ObjectId, ref: "Subject" },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
});

const timetableSchema = new mongoose.Schema(
  {
    class: { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
    section: { type: String, required: true },
    day: {
      type: String,
      enum: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
      required: true,
    },
    periods: [periodSchema],
  },
  { timestamps: true }
);

timetableSchema.index({ class: 1, section: 1, day: 1 }, { unique: true });

module.exports = mongoose.model("Timetable", timetableSchema);
