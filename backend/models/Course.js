const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    description: String,
    semester: { type: mongoose.Schema.Types.ObjectId, ref: "Semester" },
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Subject" }],
    materials: [
      {
        title: String,
        fileUrl: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
