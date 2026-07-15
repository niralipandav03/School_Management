const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    employeeId: { type: String, unique: true, sparse: true }, // auto-generated: EMP-YYYY-XXXXX
    phone: { type: String, match: [/^\d{10}$/, "Phone number must be exactly 10 digits"] },
    address: String,
    qualification: String,
    department: String,
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Subject" }],
    classTeacherOf: { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
    joiningDate: { type: Date, default: Date.now },
    profileImage: String,
  },
  { timestamps: true }
);

teacherSchema.pre("save", async function (next) {
  if (this.employeeId) return next();
  const year = new Date().getFullYear();
  const prefix = `EMP-${year}-`;
  // Derive the next number from the highest existing employeeId rather than a document
  // count, which drifts out of sync (and collides) as soon as any teacher is deleted.
  const last = await mongoose
    .model("Teacher")
    .findOne({ employeeId: new RegExp(`^${prefix}`) })
    .sort({ employeeId: -1 })
    .select("employeeId")
    .lean();
  const lastNum = last ? parseInt(last.employeeId.slice(prefix.length), 10) : 0;
  this.employeeId = `${prefix}${String(lastNum + 1).padStart(5, "0")}`;
  next();
});

module.exports = mongoose.model("Teacher", teacherSchema);
