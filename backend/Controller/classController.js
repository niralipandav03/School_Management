const Class = require("../models/Class");

const createClass = async (req, res) => {
  const schoolClass = await Class.create(req.body);
  res.status(201).json({ success: true, data: schoolClass });
};

const getClasses = async (req, res) => {
  const classes = await Class.find().sort({ name: 1 });
  res.json({ success: true, count: classes.length, data: classes });
};

const getClassById = async (req, res) => {
  const schoolClass = await Class.findById(req.params.id);
  if (!schoolClass) {
    return res.status(404).json({ success: false, message: "Class not found" });
  }
  res.json({ success: true, data: schoolClass });
};

const updateClass = async (req, res) => {
  const schoolClass = await Class.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!schoolClass) {
    return res.status(404).json({ success: false, message: "Class not found" });
  }
  res.json({ success: true, data: schoolClass });
};

const deleteClass = async (req, res) => {
  const schoolClass = await Class.findByIdAndDelete(req.params.id);
  if (!schoolClass) {
    return res.status(404).json({ success: false, message: "Class not found" });
  }
  res.json({ success: true, message: "Class deleted" });
};

const addSection = async (req, res) => {
  const schoolClass = await Class.findByIdAndUpdate(
    req.params.id,
    { $push: { sections: req.body } },
    { new: true }
  );
  if (!schoolClass) {
    return res.status(404).json({ success: false, message: "Class not found" });
  }
  res.json({ success: true, data: schoolClass });
};

const removeSection = async (req, res) => {
  const schoolClass = await Class.findByIdAndUpdate(
    req.params.id,
    { $pull: { sections: { _id: req.params.sectionId } } },
    { new: true }
  );
  res.json({ success: true, data: schoolClass });
};

module.exports = {
  createClass,
  getClasses,
  getClassById,
  updateClass,
  deleteClass,
  addSection,
  removeSection,
};
