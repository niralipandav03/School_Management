const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const {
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
} = require("../Controller/parentController");

const router = express.Router();

// Public route — register a parent
router.post("/register", asyncHandler(registerParent));

// All routes below require authenticated parent
router.use(protect, authorize("parent"));

router.get("/profile", asyncHandler(getParentProfile));
router.get("/children", asyncHandler(getMyChildren));
router.post("/children/link", asyncHandler(linkChild));
router.delete("/children/:studentId", asyncHandler(unlinkChild));

router.get("/children/:studentId/dashboard", asyncHandler(getChildDashboard));
router.get("/children/:studentId/attendance", asyncHandler(getChildAttendance));
router.get("/children/:studentId/fees", asyncHandler(getChildFees));
router.post("/children/:studentId/fees/pay", asyncHandler(payChildFee));
router.get("/children/:studentId/results", asyncHandler(getChildResults));
router.get("/children/:studentId/exams", asyncHandler(getChildExams));
router.get("/children/:studentId/assignments", asyncHandler(getChildAssignments));

router.get("/notifications", asyncHandler(getParentNotifications));

module.exports = router;
