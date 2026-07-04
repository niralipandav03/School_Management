const express = require("express");
const {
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
} = require("../Controller/studentController");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const validateObjectId = require("../middleware/validateObjectId");

const router = express.Router();

router.post("/", protect, authorize("admin"), asyncHandler(registerStudent));
router.post("/register", protect, authorize("admin"), asyncHandler(registerStudent));
router.get("/dashboard", protect, authorize("student"), asyncHandler(getStudentDashboard));
router.get("/profile", protect, authorize("student"), asyncHandler(getStudentProfile));
router.get("/attendance", protect, authorize("student"), asyncHandler(getMyAttendance));
router.get("/fees", protect, authorize("student"), asyncHandler(getMyFees));
router.get("/results", protect, authorize("student"), asyncHandler(getMyResults));
router.get("/assignments", protect, authorize("student"), asyncHandler(getMyAssignments));
router.get("/notifications", protect, authorize("student"), asyncHandler(getMyNotifications));
router.get("/timetable", protect, authorize("student"), asyncHandler(getMyTimetable));

router.get("/", protect, authorize("admin", "teacher"), asyncHandler(getAllStudents));
router.get("/:id", protect, authorize("admin", "teacher"), validateObjectId(), asyncHandler(getStudentById));
router.put("/:id", protect, authorize("admin"), validateObjectId(), asyncHandler(updateStudent));
router.delete("/:id", protect, authorize("admin"), validateObjectId(), asyncHandler(deleteStudent));

module.exports = router;
