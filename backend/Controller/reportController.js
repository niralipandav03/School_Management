const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Attendance = require("../models/Attendance");
const Fee = require("../models/Fee");
const Result = require("../models/Result");
const resolveStudent = require("../utils/resolveStudent");

const buildStudentReport = async (student) => {
  const [attendance, fees, results] = await Promise.all([
    Attendance.find({ student: student._id }),
    Fee.find({ student: student._id }),
    Result.find({ student: student._id }).populate("exam", "name maxMarks"),
  ]);

  const attTotal = attendance.length;
  const attPresent = attendance.filter((a) => ["present", "late"].includes(a.status)).length;

  return {
    student,
    name: student.user?.name,
    course: student.course?.name || student.course?.code || null,
    attendance: attTotal > 0 ? Math.round((attPresent / attTotal) * 100) : 0,
    attendanceDetails: {
      total: attTotal,
      present: attPresent,
      percentage: attTotal > 0 ? Math.round((attPresent / attTotal) * 100) : 0,
    },
    fees: {
      total: fees.length,
      paid: fees.filter((f) => f.status === "paid").length,
      pending: fees.filter((f) => f.status !== "paid").length,
    },
    academics: { examsTaken: results.length, results },
  };
};

const getAllStudentsReports = async (req, res) => {
  const filter = {};
  if (req.query.classId) filter.class = req.query.classId;
  if (req.query.courseId) filter.course = req.query.courseId;

  const students = await Student.find(filter)
    .populate("user", "name email")
    .populate("class", "name")
    .populate("course", "name code");

  const data = await Promise.all(students.map((s) => buildStudentReport(s)));

  res.json({ success: true, count: data.length, data });
};

const getStudentReport = async (req, res) => {
  const student = await resolveStudent(req.params.id);
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }

  await student.populate([
    { path: "user", select: "name email" },
    { path: "class", select: "name" },
    { path: "course", select: "name code" },
  ]);

  const report = await buildStudentReport(student);
  res.json({ success: true, data: report });
};

const getAttendanceSummaryReport = async (req, res) => {
  const { classId, section, startDate, endDate } = req.query;
  const filter = {};
  if (classId) filter.class = classId;
  if (section) filter.section = section;
  if (startDate && endDate) {
    filter.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
  }

  const records = await Attendance.find(filter).populate("student", "rollNumber");
  res.json({ success: true, count: records.length, data: records });
};

const getFeeCollectionReport = async (req, res) => {
  const fees = await Fee.find()
    .populate({ path: "student", populate: { path: "user", select: "name" } });

  const summary = {
    totalFees: fees.length,
    collected: fees.reduce((s, f) => s + f.paidAmount, 0),
    expected: fees.reduce((s, f) => s + f.amount, 0),
    pending: fees.reduce((s, f) => s + (f.amount - f.paidAmount), 0),
  };

  res.json({ success: true, data: { summary, fees } });
};

const getTeacherReport = async (req, res) => {
  const teacher = await Teacher.findById(req.params.id)
    .populate("user", "name email")
    .populate("subjects", "name code");
  res.json({ success: true, data: teacher });
};

module.exports = {
  getAllStudentsReports,
  getStudentReport,
  getAttendanceSummaryReport,
  getFeeCollectionReport,
  getTeacherReport,
};
