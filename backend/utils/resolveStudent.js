const mongoose = require("mongoose");
const Student = require("../models/Student");

const resolveStudent = async (idOrRoll) => {
  if (!idOrRoll) return null;
  const value = String(idOrRoll).trim();
  if (mongoose.Types.ObjectId.isValid(value) && String(value).length === 24) {
    return Student.findById(value);
  }
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return Student.findOne({ rollNumber: new RegExp(`^${escaped}$`, "i") });
};

module.exports = resolveStudent;
