const mongoose = require("mongoose");

const parentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    phone: { type: String },
    address: { type: String },
    relation: { type: String, enum: ["father", "mother", "guardian"], default: "father" },
    children: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Parent", parentSchema);
