const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    studentUniqueId: { type: String, unique: true, sparse: true }, // e.g. EDU-2025-00001
    rollNumber: { type: String, required: true },
    dateOfBirth: Date,
    gender: { type: String, enum: ["male", "female", "other"] },
    phone: String,
    address: String,
    fatherName: String,
    motherName: String,
    class: { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
    section: String,
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    admissionDate: { type: Date, default: Date.now },
    profileImage: String,
  },
  { timestamps: true }
);

/* Auto-generate studentUniqueId before save if missing */
studentSchema.pre("save", async function (next) {
  if (this.studentUniqueId) return next();
  const year = new Date().getFullYear();
  const count = await mongoose.model("Student").countDocuments();
  this.studentUniqueId = `EDU-${year}-${String(count + 1).padStart(5, "0")}`;
  next();
});

// Same roll number is allowed across different sections, but must be unique within a section
studentSchema.index({ rollNumber: 1, section: 1 }, { unique: true });

module.exports = mongoose.model("Student", studentSchema);
