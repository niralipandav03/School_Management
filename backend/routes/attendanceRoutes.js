const express = require("express");
const {
  markAttendance,
  getDailyAttendance,
  getMonthlyReport,
  getStudentMonthlyReport,
  getStudentAttendanceReport,
  getAttendanceStats,
} = require("../Controller/attendanceController");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.use(protect, authorize("admin", "teacher"));

router.post("/", asyncHandler(markAttendance));
router.get("/daily", asyncHandler(getDailyAttendance));
router.get("/monthly", asyncHandler(getMonthlyReport));
router.get("/monthly/:studentIdOrRoll", asyncHandler(getStudentMonthlyReport));
router.get("/stats", asyncHandler(getAttendanceStats));
router.get("/student/:studentId", asyncHandler(getStudentAttendanceReport));

module.exports = router;
