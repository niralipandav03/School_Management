const Student = require("../models/Student");
const Teacher = require("../models/Teacher");
const Course = require("../models/Course");
const Fee = require("../models/Fee");
const Attendance = require("../models/Attendance");
const Activity = require("../models/Activity");

const getAdminDashboard = async (req, res) => {
  const [totalStudents, totalTeachers, totalCourses, pendingFees, recentActivities] =
    await Promise.all([
      Student.countDocuments(),
      Teacher.countDocuments(),
      Course.countDocuments(),
      Fee.countDocuments({ status: { $in: ["pending", "partial", "overdue"] } }),
      Activity.find().populate("performedBy", "name role").sort({ createdAt: -1 }).limit(10),
    ]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const todayAttendance = await Attendance.find({
    date: { $gte: today, $lt: tomorrow },
  });
  const presentCount = todayAttendance.filter((a) => a.status === "present").length;

  const pendingFeesData = await Fee.find({
    status: { $in: ["pending", "partial", "overdue"] },
  });
  const totalPendingAmount = pendingFeesData.reduce(
    (sum, f) => sum + (f.amount - f.paidAmount),
    0
  );

  const feeTotals = await Fee.aggregate([
    {
      $group: {
        _id: null,
        totalFeesCollected: { $sum: "$paidAmount" },
        totalFeesExpected: { $sum: "$amount" },
      },
    },
  ]);
  const totalFeesCollected = feeTotals[0]?.totalFeesCollected ?? 0;

  res.json({
    success: true,
    data: {
      totalStudents,
      totalTeachers,
      totalCourses,
      pendingFees,
      totalPendingAmount,
      totalFeesCollected,
      attendanceStatistics: {
        markedToday: todayAttendance.length,
        presentToday: presentCount,
        rate:
          todayAttendance.length > 0
            ? Math.round((presentCount / todayAttendance.length) * 100)
            : 0,
      },
      recentActivities,
    },
  });
};

const getDashboardStats = async (req, res) => {
  try {
    res.status(200).json({
      totalStudents: 1200,
      totalTeachers: 85,
      attendance: 92,
      revenue: 85000,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getAdminDashboard,
  getDashboardStats,
};