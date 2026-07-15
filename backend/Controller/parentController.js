const User = require("../models/User");
const Parent = require("../models/Parent");
const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Fee = require("../models/Fee");
const FeePayment = require("../models/FeePayment");
const Result = require("../models/Result");
const Exam = require("../models/Exam");
const Assignment = require("../models/Assignment");
const Notification = require("../models/Notification");
const generateToken = require("../utils/generateToken");

const generateReceiptNumber = () =>
  `RCP-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

/* ── Register a parent ─────────────────────────────────────────────── */
const registerParent = async (req, res) => {
  const { name, email, password, fatherName, motherName, phone, address, relation, childRollNumber } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "name, email, and password are required" });
  }

  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ success: false, message: "Email already registered" });
  }

  const user = await User.create({ name, email, password, role: "parent" });

  // Optionally link a child by roll number at registration
  let children = [];
  if (childRollNumber) {
    const student = await Student.findOne({ rollNumber: childRollNumber });
    if (student) children.push(student._id);
  }

  const parent = await Parent.create({ user: user._id, fatherName, motherName, phone, address, relation, children });

  res.status(201).json({
    success: true,
    data: { _id: user._id, name: user.name, email: user.email, role: user.role, parentId: parent._id },
    token: generateToken(user._id),
  });
};

/* ── Get parent profile ─────────────────────────────────────────────── */
const getParentProfile = async (req, res) => {
  const parent = await Parent.findOne({ user: req.user._id })
    .populate("user", "name email")
    .populate({ path: "children", populate: { path: "user", select: "name email" } });

  if (!parent) {
    return res.status(404).json({ success: false, message: "Parent profile not found" });
  }
  res.json({ success: true, data: parent });
};

/* ── Link a child by studentUniqueId OR rollNumber ─────────────────── */
const linkChild = async (req, res) => {
  const { rollNumber, studentUniqueId } = req.body;
  const identifier = studentUniqueId || rollNumber;
  if (!identifier) {
    return res.status(400).json({ success: false, message: "studentUniqueId or rollNumber is required" });
  }

  const parent = await Parent.findOne({ user: req.user._id });
  if (!parent) {
    return res.status(404).json({ success: false, message: "Parent profile not found" });
  }

  // Search by unique ID first, then fall back to roll number
  const student = studentUniqueId
    ? await Student.findOne({ studentUniqueId })
    : await Student.findOne({ rollNumber });

  if (!student) {
    return res.status(404).json({
      success: false,
      message: `Student not found with ${studentUniqueId ? `ID "${studentUniqueId}"` : `roll number "${rollNumber}"`}`,
    });
  }

  if (!parent.children.some((c) => c.toString() === student._id.toString())) {
    parent.children.push(student._id);
    await parent.save();
  }

  const populated = await Parent.findById(parent._id).populate({
    path: "children",
    populate: [{ path: "user", select: "name email" }, { path: "class", select: "name" }],
  });

  res.json({ success: true, data: populated.children });
};

/* ── Remove a child link ─────────────────────────────────────────────── */
const unlinkChild = async (req, res) => {
  const parent = await Parent.findOne({ user: req.user._id });
  if (!parent) return res.status(404).json({ success: false, message: "Parent profile not found" });

  parent.children = parent.children.filter((c) => c.toString() !== req.params.studentId);
  await parent.save();
  res.json({ success: true, message: "Child removed" });
};

/* ── Helper: get parent + validate child access ─────────────────────── */
const getParentAndChild = async (userId, studentId) => {
  const parent = await Parent.findOne({ user: userId });
  if (!parent) return { error: "Parent profile not found" };

  const hasAccess = parent.children.some((c) => c.toString() === studentId);
  if (!hasAccess) return { error: "You do not have access to this student" };

  const student = await Student.findById(studentId)
    .populate("user", "name email")
    .populate("class", "name")
    .populate("course", "name code");

  if (!student) return { error: "Student not found" };
  return { parent, student };
};

/* ── Dashboard summary for one child ────────────────────────────────── */
const getChildDashboard = async (req, res) => {
  const { studentId } = req.params;
  const result = await getParentAndChild(req.user._id, studentId);
  if (result.error) return res.status(403).json({ success: false, message: result.error });

  const { student } = result;

  const [attendanceRecords, fees, results, upcomingExams, notifications] = await Promise.all([
    Attendance.find({ student: student._id }),
    Fee.find({ student: student._id }),
    Result.find({ student: student._id }).populate({ path: "exam", select: "name maxMarks" }),
    Exam.find({ examDate: { $gte: new Date() } }).sort({ examDate: 1 }).limit(5),
    Notification.find({ $or: [{ targetRole: "all" }, { targetRole: "student" }, { targetRole: "parent" }] })
      .sort({ createdAt: -1 }).limit(5),
  ]);

  const total = attendanceRecords.length;
  const present = attendanceRecords.filter((r) => ["present", "late"].includes(r.status)).length;
  const attendancePercentage = total > 0 ? Math.round((present / total) * 100) : 0;

  const pendingFees = fees.filter((f) => f.status !== "paid");
  const totalDue = pendingFees.reduce((s, f) => s + (f.amount - f.paidAmount), 0);

  const avgPercentage = results.length > 0
    ? Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length)
    : null;

  res.json({
    success: true,
    data: {
      student,
      attendancePercentage,
      attendanceStats: { total, present, absent: total - present },
      feeStatus: { total: fees.length, pending: pendingFees.length, totalDue },
      academics: { examsTaken: results.length, averagePercentage: avgPercentage },
      upcomingExams,
      recentNotifications: notifications,
    },
  });
};

/* ── Child attendance ────────────────────────────────────────────────── */
const getChildAttendance = async (req, res) => {
  const { studentId } = req.params;
  const result = await getParentAndChild(req.user._id, studentId);
  if (result.error) return res.status(403).json({ success: false, message: result.error });

  const { student } = result;
  const { month, year } = req.query;
  const filter = { student: student._id };
  if (month && year) {
    filter.date = { $gte: new Date(year, month - 1, 1), $lte: new Date(year, month, 0, 23, 59, 59) };
  }

  const records = await Attendance.find(filter).sort({ date: -1 });
  const total = records.length;
  const present = records.filter((r) => ["present", "late"].includes(r.status)).length;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  res.json({
    success: true,
    data: { records, stats: { total, present, absent: total - present, percentage } },
  });
};

/* ── Child fees ──────────────────────────────────────────────────────── */
const getChildFees = async (req, res) => {
  const { studentId } = req.params;
  const result = await getParentAndChild(req.user._id, studentId);
  if (result.error) return res.status(403).json({ success: false, message: result.error });

  const fees = await Fee.find({ student: result.student._id }).sort({ dueDate: -1 });
  const pending = fees.filter((f) => f.status !== "paid");
  const totalDue = pending.reduce((s, f) => s + (f.amount - f.paidAmount), 0);

  res.json({ success: true, data: { fees, pendingCount: pending.length, totalDue } });
};

/* ── Child results ───────────────────────────────────────────────────── */
const getChildResults = async (req, res) => {
  const { studentId } = req.params;
  const result = await getParentAndChild(req.user._id, studentId);
  if (result.error) return res.status(403).json({ success: false, message: result.error });

  const results = await Result.find({ student: result.student._id })
    .populate({ path: "exam", populate: [{ path: "subject", select: "name" }, { path: "course", select: "name" }] })
    .sort({ createdAt: -1 });

  res.json({ success: true, data: results });
};

/* ── Child exams ─────────────────────────────────────────────────────── */
const getChildExams = async (req, res) => {
  const { studentId } = req.params;
  const result = await getParentAndChild(req.user._id, studentId);
  if (result.error) return res.status(403).json({ success: false, message: result.error });

  const exams = await Exam.find()
    .populate("course", "name")
    .populate("subject", "name")
    .sort({ examDate: -1 });

  res.json({ success: true, data: exams });
};

/* ── Child assignments ───────────────────────────────────────────────── */
const getChildAssignments = async (req, res) => {
  const { studentId } = req.params;
  const result = await getParentAndChild(req.user._id, studentId);
  if (result.error) return res.status(403).json({ success: false, message: result.error });

  const { student } = result;
  const query = {};
  if (student.section) {
    query.$or = [
      { section: { $in: [student.section, null, ""] } },
      { class: student.class?._id },
    ];
  } else if (student.class) {
    query.class = student.class._id;
  }

  const assignments = await Assignment.find(query)
    .populate({ path: "teacher", populate: { path: "user", select: "name" } })
    .sort({ dueDate: 1 });

  res.json({ success: true, data: assignments });
};

/* ── Notifications ───────────────────────────────────────────────────── */
const getParentNotifications = async (req, res) => {
  const notifications = await Notification.find({
    $or: [{ targetRole: "all" }, { targetRole: "student" }, { targetRole: "parent" }],
  })
    .populate("sentBy", "name role")
    .sort({ createdAt: -1 })
    .limit(50);

  res.json({ success: true, data: notifications });
};

/* ── Get all linked children ─────────────────────────────────────────── */
const getMyChildren = async (req, res) => {
  const parent = await Parent.findOne({ user: req.user._id })
    .populate({
      path: "children",
      populate: [{ path: "user", select: "name email" }, { path: "class", select: "name" }, { path: "course", select: "name code" }],
    });

  if (!parent) return res.status(404).json({ success: false, message: "Parent profile not found" });
  res.json({ success: true, data: parent.children });
};

/* ── Parent pays a child's fee online ───────────────────────────────── */
const payChildFee = async (req, res) => {
  const { studentId } = req.params;
  const { feeId, amount, paymentMethod, transactionId, upiId, cardLast4 } = req.body;

  const result = await getParentAndChild(req.user._id, studentId);
  if (result.error) return res.status(403).json({ success: false, message: result.error });

  const fee = await Fee.findById(feeId);
  if (!fee) return res.status(404).json({ success: false, message: "Fee record not found" });

  if (fee.student.toString() !== result.student._id.toString()) {
    return res.status(403).json({ success: false, message: "This fee does not belong to your child" });
  }

  const payAmt = Number(amount) || (fee.amount - fee.paidAmount);
  if (payAmt <= 0) return res.status(400).json({ success: false, message: "Nothing to pay" });
  if (fee.paidAmount + payAmt > fee.amount) {
    return res.status(400).json({ success: false, message: "Payment exceeds fee amount" });
  }

  fee.paidAmount += payAmt;
  fee.status = fee.paidAmount >= fee.amount ? "paid" : "partial";
  await fee.save();

  const txnId = transactionId || `TXN-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
  const payment = await FeePayment.create({
    fee: fee._id,
    student: fee.student,
    amount: payAmt,
    paymentMethod: paymentMethod || "online",
    transactionId: txnId,
    receiptNumber: generateReceiptNumber(),
  });

  res.status(201).json({
    success: true,
    message: "Payment successful",
    data: {
      receiptNumber: payment.receiptNumber,
      transactionId: txnId,
      amount: payAmt,
      feeStatus: fee.status,
      paidAt: payment.paidAt,
    },
  });
};

module.exports = {
  registerParent,
  getParentProfile,
  linkChild,
  unlinkChild,
  getChildDashboard,
  getChildAttendance,
  getChildFees,
  getChildResults,
  getChildExams,
  getChildAssignments,
  getParentNotifications,
  getMyChildren,
  payChildFee,
};
