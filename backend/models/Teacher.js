const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    employeeId: { type: String, required: true, unique: true },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      match: [/^\d{10}$/, "Phone number must be exactly 10 digits"],
    },
    address: String,
    qualification: String,
    department: String,
    subjects: [{ type: mongoose.Schema.Types.ObjectId, ref: "Subject" }],
    joiningDate: { type: Date, default: Date.now },
    profileImage: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Teacher", teacherSchema);
