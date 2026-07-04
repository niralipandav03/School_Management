const mongoose = require("mongoose");
const Course = require("../models/Course");
const Subject = require("../models/Subject");
const Semester = require("../models/Semester");
const Teacher = require("../models/Teacher");
const logActivity = require("../utils/logActivity");

const parseSubjectsInput = (subjects) => {
  if (!subjects) return [];
  if (typeof subjects === "string") {
    try {
      return JSON.parse(subjects);
    } catch {
      return null;
    }
  }
  return Array.isArray(subjects) ? subjects : [];
};

const createSubjectsForCourse = async (courseId, subjects) => {
  const subjectIds = [];
  for (const item of subjects) {
    if (mongoose.Types.ObjectId.isValid(item) && String(item).length === 24) {
      subjectIds.push(item);
      continue;
    }
    if (item && typeof item === "object" && item.name && item.code) {
      const subject = await Subject.create({
        name: item.name,
        code: item.code,
        credits: item.credits,
        course: courseId,
        teacher: item.teacherId || item.teacher,
      });
      subjectIds.push(subject._id);
    }
  }
  return subjectIds;
};

const createCourse = async (req, res) => {
  const { name, code, description, semester, subjects: subjectsInput } = req.body;

  if (!name || !code) {
    return res.status(400).json({ success: false, message: "name and code are required" });
  }

  const subjects = parseSubjectsInput(subjectsInput);
  if (subjectsInput && subjects === null) {
    return res.status(400).json({
      success: false,
      message: "subjects must be a JSON array of { name, code } objects",
    });
  }

  const course = await Course.create({ name, code, description, semester });

  if (subjects.length > 0) {
    const subjectIds = await createSubjectsForCourse(course._id, subjects);
    course.subjects = subjectIds;
    await course.save();
  }

  await logActivity("Course created", req.user._id, "Course", course._id);

  const populated = await Course.findById(course._id)
    .populate("semester", "name")
    .populate("subjects", "name code credits");

  res.status(201).json({ success: true, data: populated });
};

const getCourses = async (req, res) => {
  const courses = await Course.find()
    .populate("semester", "name")
    .populate("subjects", "name code teacher");
  res.json({ success: true, count: courses.length, data: courses });
};

const getCourseById = async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate("semester")
    .populate({ path: "subjects", populate: { path: "teacher", select: "employeeId" } });
  if (!course) {
    return res.status(404).json({ success: false, message: "Course not found" });
  }
  res.json({ success: true, data: course });
};

const updateCourse = async (req, res) => {
  const { name, code, description, semester, subjects: subjectsInput } = req.body;
  const updates = { ...(name && { name }), ...(code && { code }), description, semester };

  const course = await Course.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!course) {
    return res.status(404).json({ success: false, message: "Course not found" });
  }

  if (subjectsInput !== undefined) {
    const subjects = parseSubjectsInput(subjectsInput);
    if (subjects === null) {
      return res.status(400).json({
        success: false,
        message: "subjects must be a JSON array of { name, code } objects",
      });
    }
    const subjectIds = await createSubjectsForCourse(course._id, subjects);
    course.subjects = subjectIds;
    await course.save();
  }

  const populated = await Course.findById(course._id)
    .populate("semester", "name")
    .populate("subjects", "name code credits");

  res.json({ success: true, data: populated });
};

const deleteCourse = async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) {
    return res.status(404).json({ success: false, message: "Course not found" });
  }
  await Subject.deleteMany({ course: req.params.id });
  res.json({ success: true, message: "Course deleted" });
};

const addSubject = async (req, res) => {
  const { name, code, credits, teacherId } = req.body;
  if (!name || !code) {
    return res.status(400).json({ success: false, message: "name and code are required" });
  }
  const subject = await Subject.create({
    name,
    code,
    credits,
    course: req.params.id,
    teacher: teacherId,
  });
  await Course.findByIdAndUpdate(req.params.id, { $push: { subjects: subject._id } });
  res.status(201).json({ success: true, data: subject });
};

const assignTeacherToSubject = async (req, res) => {
  const { teacherId } = req.body;
  const subject = await Subject.findByIdAndUpdate(
    req.params.subjectId,
    { teacher: teacherId },
    { new: true }
  );
  if (teacherId) {
    await Teacher.findByIdAndUpdate(teacherId, { $addToSet: { subjects: subject._id } });
  }
  res.json({ success: true, data: subject });
};

const uploadCourseMaterial = async (req, res) => {
  const { title } = req.body;
  const course = await Course.findById(req.params.id);
  if (!course) {
    return res.status(404).json({ success: false, message: "Course not found" });
  }
  course.materials.push({
    title,
    fileUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
  });
  await course.save();
  res.json({ success: true, data: course });
};

const createSemester = async (req, res) => {
  if (req.body.isActive) {
    await Semester.updateMany({}, { isActive: false });
  }
  const semester = await Semester.create(req.body);
  res.status(201).json({ success: true, data: semester });
};

const getSemesters = async (req, res) => {
  const semesters = await Semester.find().sort({ startDate: -1 });
  res.json({ success: true, data: semesters });
};

const updateSemester = async (req, res) => {
  if (req.body.isActive) {
    await Semester.updateMany({ _id: { $ne: req.params.id } }, { isActive: false });
  }
  const semester = await Semester.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: semester });
};

module.exports = {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  addSubject,
  assignTeacherToSubject,
  uploadCourseMaterial,
  createSemester,
  getSemesters,
  updateSemester,
};
