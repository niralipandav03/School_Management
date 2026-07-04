const express = require("express");
const upload = require("../middleware/upload");
const {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  addSubject,
  assignTeacherToSubject,
  uploadCourseMaterial,
  createSemester,
  getSemesters,
  updateSemester,
} = require("../Controller/courseController");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.use(protect, authorize("admin"));

router.route("/semesters")
  .get(asyncHandler(getSemesters))
  .post(asyncHandler(createSemester));
router.put("/semesters/:id", asyncHandler(updateSemester));

router.route("/")
  .get(asyncHandler(getCourses))
  .post(asyncHandler(createCourse));

router.route("/:id")
  .get(asyncHandler(getCourseById))
  .put(asyncHandler(updateCourse))
  .delete(asyncHandler(deleteCourse));

router.post("/:id/subjects", asyncHandler(addSubject));
router.put("/:id/subjects/:subjectId/assign-teacher", asyncHandler(assignTeacherToSubject));
router.post("/:id/materials", upload.single("file"), asyncHandler(uploadCourseMaterial));

module.exports = router;
