const mongoose = require("mongoose");
const Subject = require("../models/Subject");

const resolveSubject = async (idOrCode, courseId) => {
  if (!idOrCode) return null;
  const value = String(idOrCode).trim();
  if (mongoose.Types.ObjectId.isValid(value) && String(value).length === 24) {
    return Subject.findById(value);
  }
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter = {
    $or: [
      { code: new RegExp(`^${escaped}$`, "i") },
      { name: new RegExp(`^${escaped}$`, "i") },
    ],
  };
  if (courseId) filter.course = courseId;
  return Subject.findOne(filter);
};

module.exports = resolveSubject;
