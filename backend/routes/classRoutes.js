const express = require("express");
const {
  createClass,
  getClasses,
  getClassById,
  updateClass,
  deleteClass,
  addSection,
  removeSection,
} = require("../Controller/classController");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

// Teachers can read classes (for attendance filtering); write ops are admin-only
router.get("/", protect, authorize("admin", "teacher"), asyncHandler(getClasses));

router.use(protect, authorize("admin"));

router.route("/")
  .post(asyncHandler(createClass));

router.route("/:id")
  .get(asyncHandler(getClassById))
  .put(asyncHandler(updateClass))
  .delete(asyncHandler(deleteClass));

router.post("/:id/sections", asyncHandler(addSection));
router.delete("/:id/sections/:sectionId", asyncHandler(removeSection));

module.exports = router;
