const express = require("express");
const {
  createExam,
  getExams,
  getExamById,
  updateExam,
  deleteExam,
  uploadMarks,
  uploadMarksFlexible,
  getExamResults,
  getReportCard,
} = require("../Controller/examController");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.use(protect);

router.get("/report-card/:studentId", authorize("admin", "student", "teacher"), asyncHandler(getReportCard));
router.post("/upload-marks", authorize("admin", "teacher"), asyncHandler(uploadMarksFlexible));

router.route("/")
  .get(authorize("admin", "teacher", "student"), asyncHandler(getExams))
  .post(authorize("admin", "teacher"), asyncHandler(createExam));

router.route("/:id")
  .get(authorize("admin", "teacher", "student"), asyncHandler(getExamById))
  .put(authorize("admin", "teacher"), asyncHandler(updateExam))
  .delete(authorize("admin"), asyncHandler(deleteExam));

router.post("/:id/marks", authorize("admin", "teacher"), asyncHandler(uploadMarks));
router.get("/:id/results", authorize("admin", "teacher", "student"), asyncHandler(getExamResults));

module.exports = router;
