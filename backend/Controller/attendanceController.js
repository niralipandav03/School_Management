const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const Teacher = require("../models/Teacher");

const normalizeStatus = (status) => {
  if (!status) return null;
  const value = String(status).toLowerCase();
  const allowed = ["present", "absent", "late", "excused"];
  return allowed.includes(value) ? value : null;
};

const resolveStudent = async (idOrRoll) => {
  if (!idOrRoll) return null;
  const value = String(idOrRoll).trim();
  if (mongoose.Types.ObjectId.isValid(value) && String(value).length === 24) {
    return Student.findById(value);
  }
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return Student.findOne({ rollNumber: new RegExp(`^${escaped}$`, "i") });
};

const getDailyAttendance = async (req, res) => {
  const { classId, section, date } = req.query;
  const attendanceDate = date ? new Date(date) : new Date();
  attendanceDate.setHours(0, 0, 0, 0);
  const nextDay = new Date(attendanceDate);
  nextDay.setDate(nextDay.getDate() + 1);

  const filter = { date: { $gte: attendanceDate, $lt: nextDay } };
  if (classId) filter.class = classId;
  if (section) filter.section = section;

  const records = await Attendance.find(filter)
    .populate("student", "rollNumber")
    .populate({ path: "student", populate: { path: "user", select: "name" } });

  res.json({ success: true, count: records.length, data: records });
};

const getMonthlyReport = async (req, res) => {
  const { classId, section, month, year, studentId, rollNumber } = req.query;
  const studentLookup = studentId || rollNumber;
  if (studentLookup) {
    req.params.studentIdOrRoll = studentLookup;
    return getStudentMonthlyReport(req, res);
  }

  if (!classId || !section || !month || !year) {
    return res.status(400).json({
      success: false,
      message:
        "For class report: ?classId=&section=&month=5&year=2026 | For student: /monthly/STU001 or ?rollNumber=STU001",
    });
  }

  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const records = await Attendance.find({
    class: classId,
    section,
    date: { $gte: start, $lte: end },
  }).populate("student", "rollNumber");

  const summary = {};
  for (const record of records) {
    const sid = record.student._id.toString();
    if (!summary[sid]) {
      summary[sid] = { student: record.student, present: 0, absent: 0, late: 0, total: 0 };
    }
    summary[sid].total += 1;
    if (record.status === "present") summary[sid].present += 1;
    else if (record.status === "late") summary[sid].late += 1;
    else summary[sid].absent += 1;
  }

  const report = Object.values(summary).map((s) => ({
    ...s,
    percentage: s.total > 0 ? Math.round(((s.present + s.late) / s.total) * 100) : 0,
  }));

  res.json({ success: true, data: report });
};

const getStudentMonthlyReport = async (req, res) => {
  const lookup = req.params.studentIdOrRoll;
  const student = await resolveStudent(lookup);
  if (!student) {
    const samples = await Student.find().select("rollNumber").limit(5).lean();
    return res.status(404).json({
      success: false,
      message: `Student not found: "${lookup}"`,
      hint: "Use exact rollNumber from GET /api/students",
      sampleRollNumbers: samples.map((s) => s.rollNumber),
    });
  }

  const now = new Date();
  const month = Number(req.query.month) || now.getMonth() + 1;
  const year = Number(req.query.year) || now.getFullYear();
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const records = await Attendance.find({
    student: student._id,
    date: { $gte: start, $lte: end },
  }).sort({ date: 1 });

  const present = records.filter((r) => ["present", "late"].includes(r.status)).length;
  const total = records.length;

  res.json({
    success: true,
    data: {
      student: {
        _id: student._id,
        rollNumber: student.rollNumber,
        section: student.section,
      },
      month,
      year,
      records,
      stats: {
        total,
        present,
        absent: total - present,
        percentage: total > 0 ? Math.round((present / total) * 100) : 0,
      },
    },
  });
};

const getStudentAttendanceReport = async (req, res) => {
  const student = await resolveStudent(req.params.studentId);
  if (!student) {
    return res.status(404).json({ success: false, message: "Student not found" });
  }

  const records = await Attendance.find({ student: student._id }).sort({ date: -1 });
  const total = records.length;
  const present = records.filter((r) => ["present", "late"].includes(r.status)).length;

  res.json({
    success: true,
    data: {
      student,
      records,
      percentage: total > 0 ? Math.round((present / total) * 100) : 0,
      stats: { total, present, absent: total - present },
    },
  });
};

const getAttendanceStats = async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayRecords = await Attendance.find({
    date: { $gte: today, $lt: tomorrow },
  });

  const presentToday = todayRecords.filter((r) => ["present", "late"].includes(r.status)).length;
  const absentToday = todayRecords.filter((r) => r.status === "absent").length;

  res.json({
    success: true,
    data: {
      totalMarked: todayRecords.length,
      presentToday,
      absentToday,
      attendanceRate:
        todayRecords.length > 0
          ? Math.round((presentToday / todayRecords.length) * 100)
          : 0,
    },
  });
};

const markAttendance = async (req, res) => {
  let { classId, section, date, records, studentId, status, remarks } = req.body;

  if (studentId && !records) {
    records = [{ studentId, status, remarks }];
  }

  if (!records?.length) {
    return res.status(400).json({
      success: false,
      message: "Send { studentId, date, status } or { classId, section, date, records: [...] }",
    });
  }

  const attendanceDate = date ? new Date(date) : new Date();
  attendanceDate.setHours(0, 0, 0, 0);

  let markedBy = null;
  if (req.user.role === "teacher") {
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher profile not found" });
    }
    markedBy = teacher._id;
  }

  const results = [];
  for (const record of records) {
    const lookup = record.studentId || record.rollNumber || studentId;
    const student = await resolveStudent(lookup);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: `Student not found: ${lookup}. Use MongoDB _id or rollNumber (e.g. STU001)`,
      });
    }

    const normalizedStatus = normalizeStatus(record.status);
    if (!normalizedStatus) {
      return res.status(400).json({
        success: false,
        message: "status must be: present, absent, late, or excused",
      });
    }

    const useClass = classId || student.class || undefined;
    const useSection = section || student.section || "A";

    const entry = await Attendance.findOneAndUpdate(
      { student: student._id, date: attendanceDate },
      {
        student: student._id,
        class: useClass,
        section: useSection,
        date: attendanceDate,
        status: normalizedStatus,
        markedBy,
        remarks: record.remarks,
      },
      { upsert: true, new: true }
    );
    results.push(entry);
  }

  res.status(201).json({ success: true, count: results.length, data: results });
};

module.exports = {
  markAttendance,
  getDailyAttendance,
  getMonthlyReport,
  getStudentMonthlyReport,
  getStudentAttendanceReport,
  getAttendanceStats,
};
