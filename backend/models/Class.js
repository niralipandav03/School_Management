const mongoose = require("mongoose");

const sectionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  capacity: { type: Number, default: 40 },
});

const classSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    sections: [sectionSchema],
    academicYear: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Class", classSchema);
