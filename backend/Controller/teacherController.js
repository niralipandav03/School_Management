const User = require("../models/User");
const Teacher = require("../models/Teacher");
const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Assignment = require("../models/Assignment");
const Result = require("../models/Result");
const Exam = require("../models/Exam");
const Notification = require("../models/Notification");
const Timetable = require("../models/Timetable");
const { calculateGrade } = require("../utils/gradeCalculator");
const logActivity = require("../utils/logActivity");

const createTeacher = async (req, res) => {
  const { name, email, password, employeeId, phone, address, qualification, department } = req.body;

  if (!phone || !/^\d{10}$/.test(phone)) {
    return res.status(400).json({ success: false, message: "Phone number is required and must be exactly 10 digits" });
  }

  const emailExists = await User.findOne({ email });
  if (emailExists) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }

  const user = await User.create({ name, email, password, role: "teacher" });
  const teacher = await Teacher.create({
    user: user._id,
    employeeId,
    phone,
    address,
    qualification,
    department,
  });

  await logActivity("Teacher created", req.user._id, "Teacher", teacher._id);
  const populated = await Teacher.findById(teacher._id).populate("user", "name email");
  res.status(201).json({ success: true, data: populated });
};

const getAllTeachers = async (req, res) => {
  const teachers = await Teacher.find()
    .populate("user", "name email isActive")
    .populate("subjects", "name code")
    .sort({ createdAt: -1 });
  res.json({ success: true, count: teachers.length, data: teachers });
};

const getTeacherById = async (req, res) => {
  const teacher = await Teacher.findById(req.params.id)
    .populate("user", "name email isActive")
    .populate("subjects");
  if (!teacher) {
    return res.status(404).json({ success: false, message: "Teacher not found" });
  }
  res.json({ success: true, data: teacher });
};

const updateTeacher = async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) {
    return res.status(404).json({ success: false, message: "Teacher not found" });
  }

  const { name, email, isActive, ...profileData } = req.body;

  if (profileData.phone !== undefined && !/^\d{10}$/.test(profileData.phone)) {
    return res.status(400).json({ success: false, message: "Phone number must be exactly 10 digits" });
  }

  if (name || email || isActive !== undefined) {
    await User.findByIdAndUpdate(teacher.user, {
      ...(name && { name }),
      ...(email && { email }),
      ...(isActive !== undefined && { isActive }),
    });
  }

  const updated = await Teacher.findByIdAndUpdate(req.params.id, profileData, {
    new: true,
    runValidators: true,
  }).populate("user", "name email");

  res.json({ success: true, data: updated });
};

const deleteTeacher = async (req, res) => {
  const teacher = await Teacher.findById(req.params.id);
  if (!teacher) {
    return res.status(404).json({ success: false, message: "Teacher not found" });
  }
  await User.findByIdAndDelete(teacher.user);
  await Teacher.findByIdAndDelete(req.params.id);
  await logActivity("Teacher deleted", req.user._id, "Teacher", teacher._id);
  res.json({ success: true, message: "Teacher removed" });
};

const getTeacherProfile = async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id })
    .populate("user", "name email")
    .populate("subjects", "name code");
  if (!teacher) {
    return res.status(404).json({ success: false, message: "Teacher profile not found" });
  }
  res.json({ success: true, data: teacher });
};

const getClassStudents = async (req, res) => {
  const { classId, section } = req.query;
  const filter = {};
  if (classId) filter.class = classId;
  if (section) filter.section = section;

  const students = await Student.find(filter)
    .populate("user", "name email")
    .sort({ rollNumber: 1 });
  res.json({ success: true, count: students.length, data: students });
};

const markAttendance = async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) return res.status(404).json({ success: false, message: "Teacher profile not found" });

  const { classId, section, date, records } = req.body;

  if (!records || !records.length) {
    return res.status(400).json({ success: false, message: "records array is required" });
  }

  const attendanceDate = date ? new Date(date) : new Date();
  attendanceDate.setHours(0, 0, 0, 0);

  const results = [];
  for (const record of records) {
    const entry = await Attendance.findOneAndUpdate(
      { student: record.studentId, date: attendanceDate },
      {
        student: record.studentId,
        class: classId || null,
        section,
        date: attendanceDate,
        status: record.status,
        markedBy: teacher._id,
        remarks: record.remarks,
      },
      { upsert: true, new: true }
    );
    results.push(entry);
  }

  await logActivity("Attendance marked", req.user._id, "Attendance", classId || section, section);
  res.json({ success: true, count: results.length, data: results });
};

const getTeacherAssignments = async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) return res.status(404).json({ success: false, message: "Teacher profile not found" });

  const assignments = await Assignment.find({ teacher: teacher._id })
    .sort({ createdAt: -1 });

  res.json({ success: true, count: assignments.length, data: assignments });
};

const uploadAssignment = async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) return res.status(404).json({ success: false, message: "Teacher profile not found" });

  const { title, description, classId, section, dueDate } = req.body;

  if (!title || !dueDate) {
    return res.status(400).json({ success: false, message: "title and dueDate are required" });
  }

  const assignment = await Assignment.create({
    title,
    description,
    teacher: teacher._id,
    class: classId || null,
    section,
    dueDate,
  });

  res.status(201).json({ success: true, data: assignment });
};

const addMarks = async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) return res.status(404).json({ success: false, message: "Teacher profile not found" });

  const { examId, marks } = req.body;

  const exam = await Exam.findById(examId);
  if (!exam) {
    return res.status(404).json({ success: false, message: "Exam not found" });
  }

  const results = [];
  for (const entry of marks) {
    const percentage = (entry.marksObtained / exam.maxMarks) * 100;
    const grade = calculateGrade(percentage);
    const result = await Result.findOneAndUpdate(
      { exam: examId, student: entry.studentId },
      {
        exam: examId,
        student: entry.studentId,
        marksObtained: entry.marksObtained,
        percentage: Math.round(percentage * 100) / 100,
        grade,
        remarks: entry.remarks,
        uploadedBy: teacher._id,
      },
      { upsert: true, new: true }
    );
    results.push(result);
  }

  res.json({ success: true, count: results.length, data: results });
};

const sendNotification = async (req, res) => {
  const { title, message, type, targetRole, targetClass, targetSection } = req.body;
  const notification = await Notification.create({
    title,
    message,
    type,
    targetRole: targetRole || "student",
    targetClass,
    targetSection,
    sentBy: req.user._id,
  });
  res.status(201).json({ success: true, data: notification });
};

const getMyNotificationsAsTeacher = async (req, res) => {
  const notifications = await Notification.find({
    $or: [{ targetRole: "all" }, { targetRole: "teacher" }],
  })
    .populate("sentBy", "name role")
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ success: true, data: notifications });
};

const manageTimetable = async (req, res) => {
  const { classId, section, day, periods } = req.body;

  if (!section || !day) {
    return res.status(400).json({ success: false, message: "section and day are required" });
  }

  const update = { section, day, periods: periods || [] };
  if (classId) update.class = classId;

  const timetable = await Timetable.findOneAndUpdate(
    { section, day },
    update,
    { upsert: true, new: true }
  );

  res.json({ success: true, data: timetable });
};

const getTeacherTimetable = async (req, res) => {
  const { section, classId } = req.query;
  const filter = {};
  if (section) filter.section = section;
  if (classId) filter.class = classId;

  const timetable = await Timetable.find(filter).sort({ day: 1 });
  res.json({ success: true, data: timetable });
};

const getTeacherDashboard = async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) return res.status(404).json({ success: false, message: "Teacher profile not found" });

  const today = new Date().toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();

  const todayClasses = await Timetable.find({ "periods.teacher": teacher._id, day: today });

  const pendingAssignments = await Assignment.find({
    teacher: teacher._id,
    dueDate: { $gte: new Date() },
  }).countDocuments();

  const recentAttendance = await Attendance.find({ markedBy: teacher._id })
    .sort({ date: -1 })
    .limit(10)
    .populate("student", "rollNumber");

  const totalStudentsMarked = await Attendance.distinct("student", { markedBy: teacher._id });

  res.json({
    success: true,
    data: {
      todayClasses,
      pendingAssignments,
      recentAttendance,
      totalStudentsMarked: totalStudentsMarked.length,
    },
  });
};

/**
 * Public — no auth required.
 * Returns basic teacher info (name, department, qualification, joining year)
 * used on the landing page testimonials section.
 */
const getPublicTeachers = async (req, res) => {
  const teachers = await Teacher.find()
    .populate("user", "name isActive")
    .select("department qualification joiningDate user")
    .sort({ joiningDate: 1 })
    .limit(20);

  // Only return active teachers with a name
  const data = teachers
    .filter((t) => t.user?.isActive !== false && t.user?.name)
    .map((t) => ({
      _id:          t._id,
      name:         t.user.name,
      department:   t.department || "Faculty",
      qualification:t.qualification || "",
      joinYear:     t.joiningDate ? new Date(t.joiningDate).getFullYear() : null,
      initials:     t.user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
    }));

  res.json({ success: true, count: data.length, data });
};

module.exports = {
  createTeacher,
  getAllTeachers,
  getTeacherById,
  updateTeacher,
  deleteTeacher,
  getTeacherProfile,
  getClassStudents,
  markAttendance,
  getTeacherAssignments,
  uploadAssignment,
  addMarks,
  sendNotification,
  getMyNotificationsAsTeacher,
  manageTimetable,
  getTeacherTimetable,
  getTeacherDashboard,
  getPublicTeachers,
};
