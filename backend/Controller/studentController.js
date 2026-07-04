const User = require("../models/User");
const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Fee = require("../models/Fee");
const Result = require("../models/Result");
const Assignment = require("../models/Assignment");
const Notification = require("../models/Notification");
const Exam = require("../models/Exam");
const Timetable = require("../models/Timetable");
const logActivity = require("../utils/logActivity");

const getStudentProfile = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id })
    .populate("user", "name email")
    .populate("class", "name sections academicYear")
    .populate("course", "name code");
  if (!student) {
    return res.status(404).json({ success: false, message: "Student profile not found" });
  }
  res.json({ success: true, data: student });
};

const registerStudent = async (req, res) => {
  const {
    name, email, password, rollNumber, dateOfBirth, gender, phone, address,
    fatherName, motherName, classId, section, courseId,
  } = req.body;

  if (!name || !email || !password || !rollNumber) {
    return res.status(400).json({
      success: false,
      message: "name, email, password, and rollNumber are required",
    });
  }

  const emailExists = await User.findOne({ email });
  if (emailExists) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }

  const rollExists = await Student.findOne({ rollNumber, section: section || null });
  if (rollExists) {
    return res.status(400).json({
      success: false,
      message: `Roll number ${rollNumber} is already taken in ${section ? `section "${section}"` : "this section"}`,
    });
  }

  const user = await User.create({ name, email, password, role: "student" });
  try {
    const student = await Student.create({
      user: user._id,
      rollNumber,
      dateOfBirth,
      gender,
      phone,
      address,
      fatherName,
      motherName,
      class: classId,
      section,
      course: courseId,
    });

    await logActivity("Student registered", req.user?._id, "Student", student._id, rollNumber);
    const populated = await Student.findById(student._id)
      .populate("user", "name email")
      .populate("class", "name")
      .populate("course", "name code");

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    await User.findByIdAndDelete(user._id);
    throw err;
  }
};

const getAllStudents = async (req, res) => {
  const filter = {};
  if (req.query.classId) filter.class = req.query.classId;
  if (req.query.section) filter.section = req.query.section;
  if (req.query.courseId) filter.course = req.query.courseId;

  const students = await Student.find(filter)
    .populate("user", "name email isActive")
    .populate("class", "name")
    .populate("course", "name code")
    .sort({ rollNumber: 1 });

  res.json({ success: true, count: students.length, data: students });
};

const getStudentById = async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate("user", "name email isActive")
    .populate("class")
    .populate("course");
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }
  res.json({ success: true, data: student });
};

const updateStudent = async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }

  const { name, email, isActive, ...profileData } = req.body;
  if (name || email || isActive !== undefined) {
    await User.findByIdAndUpdate(student.user, {
      ...(name && { name }),
      ...(email && { email }),
      ...(isActive !== undefined && { isActive }),
    });
  }

  const updated = await Student.findByIdAndUpdate(
    req.params.id,
    profileData,
    { new: true, runValidators: true }
  )
    .populate("user", "name email isActive")
    .populate("class", "name")
    .populate("course", "name code");

  await logActivity("Student updated", req.user._id, "Student", student._id);
  res.json({ success: true, data: updated });
};

const deleteStudent = async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }
  await User.findByIdAndDelete(student.user);
  await Student.findByIdAndDelete(req.params.id);
  await logActivity("Student deleted", req.user._id, "Student", student._id);
  res.json({ success: true, message: "Student removed" });
};

const getMyAttendance = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    return res.status(404).json({ success: false, message: "Profile not found" });
  }

  const { month, year } = req.query;
  const filter = { student: student._id };
  if (month && year) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    filter.date = { $gte: start, $lte: end };
  }

  const records = await Attendance.find(filter).sort({ date: -1 });
  const total = records.length;
  const present = records.filter((r) => r.status === "present" || r.status === "late").length;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  res.json({
    success: true,
    data: { records, stats: { total, present, absent: total - present, percentage } },
  });
};

const getMyFees = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });
  const fees = await Fee.find({ student: student._id }).sort({ dueDate: -1 });
  const pending = fees.filter((f) => f.status !== "paid");
  const totalDue = pending.reduce((sum, f) => sum + (f.amount - f.paidAmount), 0);
  res.json({ success: true, data: { fees, pendingCount: pending.length, totalDue } });
};

const getMyResults = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });
  const results = await Result.find({ student: student._id })
    .populate({ path: "exam", populate: [{ path: "subject", select: "name" }, { path: "course", select: "name" }] })
    .sort({ createdAt: -1 });
  res.json({ success: true, data: results });
};

const getMyAssignments = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });

  // Build a query that matches assignments sent to this student's section.
  // Teachers create assignments with class=null and a section string, so we
  // must NOT require class to match — only section matters.
  const query = {};

  if (student.section) {
    // Match assignments for this section OR assignments with no section (broadcast to all)
    query.section = { $in: [student.section, null, ""] };
  }

  // If the student also has a class, additionally allow assignments targeted
  // at their class (regardless of section).
  if (student.class) {
    if (student.section) {
      // (section matches) OR (class matches) — use $or so either criterion is enough
      query.$or = [
        { section: { $in: [student.section, null, ""] } },
        { class: student.class },
      ];
      delete query.section; // $or already covers it
    } else {
      query.class = student.class;
    }
  }

  const assignments = await Assignment.find(query)
    .populate({ path: "teacher", populate: { path: "user", select: "name" } })
    .sort({ dueDate: 1 });
  res.json({ success: true, data: assignments });
};

const getMyNotifications = async (req, res) => {
  const notifications = await Notification.find({
    $or: [
      { targetRole: "all" },
      { targetRole: "student" },
    ],
  })
    .populate("sentBy", "name role")
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ success: true, data: notifications });
};

const getMyTimetable = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });

  // Teachers create timetables by section only (no classId is sent from the form).
  // Filtering by both section AND class would produce zero results because the
  // stored timetable has class=null. So we prefer section over class.
  const filter = {};
  if (student.section) {
    filter.section = student.section;
  } else if (student.class) {
    filter.class = student.class;
  }

  const timetable = await Timetable.find(filter).sort({ day: 1 });
  res.json({ success: true, data: timetable });
};

const getStudentDashboard = async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });
  const attendanceRecords = await Attendance.find({ student: student._id });
  const total = attendanceRecords.length;
  const present = attendanceRecords.filter((r) => ["present", "late"].includes(r.status)).length;
  const attendancePercentage = total > 0 ? Math.round((present / total) * 100) : 0;

  const examFilter = { examDate: { $gte: new Date() } };
  if (student.class) examFilter.class = student.class;
  if (student.section) examFilter.$or = [{ section: student.section }, { section: { $exists: false } }, { section: "" }];
  const upcomingExams = await Exam.find(examFilter)
    .populate("subject", "name")
    .sort({ examDate: 1 })
    .limit(5);

  const notifications = await Notification.find({
    $or: [{ targetRole: "all" }, { targetRole: "student" }],
  })
    .sort({ createdAt: -1 })
    .limit(5);

  const fees = await Fee.find({ student: student._id });
  const pendingFees = fees.filter((f) => f.status !== "paid");

  res.json({
    success: true,
    data: {
      attendancePercentage,
      upcomingExams,
      notifications,
      feeStatus: {
        total: fees.length,
        pending: pendingFees.length,
        totalDue: pendingFees.reduce((s, f) => s + (f.amount - f.paidAmount), 0),
      },
    },
  });
};

module.exports = {
  getStudentProfile,
  registerStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  getMyAttendance,
  getMyFees,
  getMyResults,
  getMyAssignments,
  getMyNotifications,
  getMyTimetable,
  getStudentDashboard,
};
