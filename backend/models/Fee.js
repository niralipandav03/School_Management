const mongoose = require("mongoose");

const feeSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    title: { type: String, required: true },
    amount: { type: Number, required: true },
    dueDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["pending", "partial", "paid", "overdue"],
      default: "pending",
    },
    paidAmount: { type: Number, default: 0 },
    academicYear: String,
    semester: { type: mongoose.Schema.Types.ObjectId, ref: "Semester" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Fee", feeSchema);
