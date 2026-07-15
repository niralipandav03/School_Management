const User = require("../models/User");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Parent = require("../models/Parent");
const Class = require("../models/Class");
const generateToken = require("../utils/generateToken");
const logActivity = require("../utils/logActivity");

// @route   POST /api/auth/register-admin
const registerAdmin = async (req, res) => {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }
  const user = await User.create({ name, email, password, role: "admin" });
  await logActivity("Admin registered", user._id, "User", user._id);
  res.status(201).json({
    success: true,
    data: { _id: user._id, name: user.name, email: user.email, role: user.role },
    token: generateToken(user._id),
  });
};

// @route   POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: "Invalid credentials" });
  }
  if (!user.isActive) {
    return res.status(403).json({ success: false, message: "Account deactivated" });
  }

  let profile = null;
  if (user.role === "student") {
    profile = await Student.findOne({ user: user._id })
      .populate("class", "name")
      .populate("course", "name code");
  } else if (user.role === "teacher") {
    profile = await Teacher.findOne({ user: user._id }).populate("subjects", "name code");
  } else if (user.role === "parent") {
    profile = await Parent.findOne({ user: user._id })
      .populate({ path: "children", populate: [{ path: "user", select: "name email" }, { path: "class", select: "name" }] });
  }

  res.json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profile,
    },
    token: generateToken(user._id),
  });
};

// @route   GET /api/auth/me
const getMe = async (req, res) => {
  let profile = null;
  if (req.user.role === "student") {
    profile = await Student.findOne({ user: req.user._id })
      .populate("class")
      .populate("course");
  } else if (req.user.role === "teacher") {
    profile = await Teacher.findOne({ user: req.user._id }).populate("subjects");
  } else if (req.user.role === "parent") {
    profile = await Parent.findOne({ user: req.user._id })
      .populate({ path: "children", populate: [{ path: "user", select: "name email" }, { path: "class", select: "name" }] });
  }
  res.json({ success: true, data: { ...req.user.toObject(), profile } });
};

// @route   POST /api/auth/register-student (public self-registration)
const registerStudentPublic = async (req, res) => {
  const { name, email, password, rollNumber, classId, className, section, courseId, phone } = req.body;

  if (!name || !email || !password || !rollNumber) {
    return res.status(400).json({
      success: false,
      message: "name, email, password, and rollNumber are required",
    });
  }

  if (phone && !/^\d{10}$/.test(phone)) {
    return res.status(400).json({ success: false, message: "Phone number must be exactly 10 digits" });
  }

  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }
  const rollExists = await Student.findOne({ rollNumber, section: section || null });
  if (rollExists) {
    return res.status(400).json({
      success: false,
      message: `Roll number ${rollNumber} is already taken in ${section ? `section "${section}"` : "this section"}`,
    });
  }

  // Resolve class: accept classId directly or look up by name (e.g. "Class 5")
  let resolvedClassId = classId;
  if (!resolvedClassId && className) {
    const cls = await Class.findOne({ name: className });
    resolvedClassId = cls?._id;
  }

  const user = await User.create({ name, email, password, role: "student" });
  try {
    const student = await Student.create({
      user: user._id,
      rollNumber,
      class: resolvedClassId,
      section,
      course: courseId,
      phone: phone || undefined,
    });

    res.status(201).json({
      success: true,
      message: "Registration successful. Please login.",
      data: { studentId: student._id, rollNumber: student.rollNumber },
    });
  } catch (err) {
    await User.findByIdAndDelete(user._id);
    throw err;
  }
};

// @route POST /api/auth/register-teacher
const registerTeacher = async (req, res) => {
  try {
    const { name, email, password, department, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "name, email, and password are required" });
    }
    if (phone && !/^\d{10}$/.test(phone)) {
      return res.status(400).json({ success: false, message: "Phone number must be exactly 10 digits" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: "Teacher already exists" });
    }

    const user = await User.create({ name, email, password, role: "teacher" });

    // employeeId is auto-generated by the Teacher model pre-save hook
    const teacher = await Teacher.create({ user: user._id, department, phone });

    res.status(201).json({
      success: true,
      message: "Teacher registered successfully",
      data: { ...teacher.toObject(), employeeId: teacher.employeeId },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerAdmin,
  registerStudentPublic,
  registerTeacher,
  login,
  getMe,
};
