const express = require("express");
const {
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
} = require("../Controller/teacherController");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const validateObjectId = require("../middleware/validateObjectId");

const router = express.Router();

// Public — landing page testimonials (no auth)
router.get("/public", asyncHandler(getPublicTeachers));

router.get("/dashboard", protect, authorize("teacher"), asyncHandler(getTeacherDashboard));
router.get("/profile", protect, authorize("teacher"), asyncHandler(getTeacherProfile));
router.get("/students", protect, authorize("teacher", "admin"), asyncHandler(getClassStudents));
router.post("/attendance", protect, authorize("teacher"), asyncHandler(markAttendance));
router.get("/assignments", protect, authorize("teacher"), asyncHandler(getTeacherAssignments));
router.post("/assignments", protect, authorize("teacher"), asyncHandler(uploadAssignment));
router.post("/marks", protect, authorize("teacher"), asyncHandler(addMarks));
router.get("/notifications", protect, authorize("teacher"), asyncHandler(getMyNotificationsAsTeacher));
router.post("/notifications", protect, authorize("admin", "teacher"), asyncHandler(sendNotification));
router.get("/timetable", protect, authorize("teacher", "admin", "student"), asyncHandler(getTeacherTimetable));
router.post("/timetable", protect, authorize("teacher", "admin"), asyncHandler(manageTimetable));

router.post("/", protect, authorize("admin"), asyncHandler(createTeacher));
router.get("/", protect, authorize("admin"), asyncHandler(getAllTeachers));
router.get("/:id", protect, authorize("admin"), validateObjectId(), asyncHandler(getTeacherById));
router.put("/:id", protect, authorize("admin"), validateObjectId(), asyncHandler(updateTeacher));
router.delete("/:id", protect, authorize("admin"), validateObjectId(), asyncHandler(deleteTeacher));

module.exports = router;
