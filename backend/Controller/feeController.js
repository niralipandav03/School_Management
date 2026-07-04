const Fee = require("../models/Fee");
const FeePayment = require("../models/FeePayment");
const resolveStudent = require("../utils/resolveStudent");
const normalizeFeeStatus = require("../utils/normalizeFeeStatus");

const generateReceiptNumber = () =>
  `RCP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

const addFee = async (req, res) => {
  const {
    student: studentField,
    studentId,
    rollNumber,
    title,
    amount,
    dueDate,
    status,
    academicYear,
    semester,
  } = req.body;

  const studentLookup = studentId || studentField || rollNumber;
  if (!studentLookup || !title || amount == null || !dueDate) {
    return res.status(400).json({
      success: false,
      message: "Required: studentId (or rollNumber), title, amount, dueDate",
      example: {
        rollNumber: "STU001",
        title: "Tuition Fee",
        amount: 5000,
        dueDate: "2026-06-01",
        status: "pending",
      },
    });
  }

  const student = await resolveStudent(studentLookup);
  if (!student) {
    return res.status(404).json({
      success: false,
      message: `Student not found: ${studentLookup}. Use rollNumber or valid 24-char student _id from GET /api/students`,
    });
  }

  const normalizedStatus = normalizeFeeStatus(status);
  if (status && !normalizedStatus) {
    return res.status(400).json({
      success: false,
      message: "status must be: pending, unpaid, partial, paid, or overdue (unpaid maps to pending)",
    });
  }

  const fee = await Fee.create({
    student: student._id,
    title,
    amount,
    dueDate,
    status: normalizedStatus,
    academicYear,
    semester,
  });

  const populated = await Fee.findById(fee._id).populate({
    path: "student",
    populate: { path: "user", select: "name" },
  });
  res.status(201).json({ success: true, data: populated });
};

const getFees = async (req, res) => {
  const filter = {};
  if (req.query.studentId || req.query.rollNumber) {
    const student = await resolveStudent(req.query.studentId || req.query.rollNumber);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    filter.student = student._id;
  }
  if (req.query.status) {
    const normalized = normalizeFeeStatus(req.query.status);
    filter.status = normalized || req.query.status;
  }

  const fees = await Fee.find(filter)
    .populate({ path: "student", populate: { path: "user", select: "name" } })
    .sort({ dueDate: -1 });
  res.json({ success: true, count: fees.length, data: fees });
};

const collectFee = async (req, res) => {
  const { feeId, amount, paymentMethod, transactionId } = req.body;
  const fee = await Fee.findById(feeId);
  if (!fee) {
    return res.status(404).json({ success: false, message: "Fee record not found" });
  }

  const newPaidAmount = fee.paidAmount + amount;
  if (newPaidAmount > fee.amount) {
    return res.status(400).json({ success: false, message: "Payment exceeds fee amount" });
  }

  fee.paidAmount = newPaidAmount;
  if (newPaidAmount === fee.amount) fee.status = "paid";
  else if (newPaidAmount > 0) fee.status = "partial";
  await fee.save();

  const payment = await FeePayment.create({
    fee: feeId,
    student: fee.student,
    amount,
    paymentMethod,
    transactionId,
    receiptNumber: generateReceiptNumber(),
    collectedBy: req.user._id,
  });

  res.status(201).json({ success: true, data: { fee, payment } });
};

const getPendingFeesReport = async (req, res) => {
  const pending = await Fee.find({
    status: { $in: ["pending", "partial", "overdue"] },
  })
    .populate({ path: "student", populate: { path: "user", select: "name" } })
    .sort({ dueDate: 1 });

  const totalPending = pending.reduce((sum, f) => sum + (f.amount - f.paidAmount), 0);
  res.json({ success: true, count: pending.length, totalPending, data: pending });
};

const getReceipt = async (req, res) => {
  const payment = await FeePayment.findOne({ receiptNumber: req.params.receiptNumber })
    .populate("fee")
    .populate({ path: "student", populate: { path: "user", select: "name email" } });
  if (!payment) {
    return res.status(404).json({ success: false, message: "Receipt not found" });
  }
  res.json({ success: true, data: payment });
};

const onlinePayment = async (req, res) => {
  const { feeId, amount, transactionId } = req.body;
  req.body.paymentMethod = "online";
  req.body.feeId = feeId;
  req.body.amount = amount;
  req.body.transactionId = transactionId;
  return collectFee(req, res);
};

const updateFee = async (req, res) => {
  const updates = { ...req.body };

  if (updates.student || updates.studentId || updates.rollNumber) {
    const student = await resolveStudent(
      updates.studentId || updates.student || updates.rollNumber
    );
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }
    updates.student = student._id;
    delete updates.studentId;
    delete updates.rollNumber;
  }

  if (updates.status) {
    const normalized = normalizeFeeStatus(updates.status);
    if (!normalized) {
      return res.status(400).json({ success: false, message: "Invalid status value" });
    }
    updates.status = normalized;
  }

  const fee = await Fee.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!fee) {
    return res.status(404).json({ success: false, message: "Fee not found" });
  }
  res.json({ success: true, data: fee });
};

const deleteFee = async (req, res) => {
  await Fee.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Fee record deleted" });
};

module.exports = {
  addFee,
  getFees,
  collectFee,
  getPendingFeesReport,
  getReceipt,
  onlinePayment,
  updateFee,
  deleteFee,
};
