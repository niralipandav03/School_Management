const mongoose = require("mongoose");
const Class = require("../models/Class");

const resolveClass = async (idOrName) => {
  if (!idOrName) return null;
  const value = String(idOrName).trim();
  if (mongoose.Types.ObjectId.isValid(value) && String(value).length === 24) {
    return Class.findById(value);
  }
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return Class.findOne({ name: new RegExp(`^${escaped}$`, "i") });
};

module.exports = resolveClass;
