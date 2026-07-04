const mongoose = require("mongoose");
const Course = require("../models/Course");

const resolveCourse = async (idOrCodeOrName) => {
  if (!idOrCodeOrName) return null;
  const value = String(idOrCodeOrName).trim();
  if (mongoose.Types.ObjectId.isValid(value) && String(value).length === 24) {
    return Course.findById(value);
  }

  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const exact = await Course.findOne({
    $or: [
      { code: new RegExp(`^${escaped}$`, "i") },
      { name: new RegExp(`^${escaped}$`, "i") },
    ],
  });
  if (exact) return exact;

  return Course.findOne({
    $or: [
      { code: new RegExp(escaped, "i") },
      { name: new RegExp(escaped, "i") },
    ],
  });
};

module.exports = resolveCourse;
