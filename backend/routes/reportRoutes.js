const express = require("express");
const {
  getAllStudentsReports,
  getStudentReport,
  getAttendanceSummaryReport,
  getFeeCollectionReport,
  getTeacherReport,
} = require("../Controller/reportController");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/students", asyncHandler(getAllStudentsReports));
router.get("/students/:id", asyncHandler(getStudentReport));
router.get("/attendance", asyncHandler(getAttendanceSummaryReport));
router.get("/fees", asyncHandler(getFeeCollectionReport));
router.get("/teachers/:id", asyncHandler(getTeacherReport));

module.exports = router;
