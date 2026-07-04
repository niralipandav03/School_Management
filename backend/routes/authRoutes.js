const express = require("express");
const { registerAdmin, registerStudentPublic, login, getMe, registerTeacher } = require("../Controller/authController");
const { protect } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/register-admin", asyncHandler(registerAdmin));
router.post("/register-student", asyncHandler(registerStudentPublic));
router.post("/login", asyncHandler(login));
router.get("/me", protect, asyncHandler(getMe));
router.post("/register-teacher", registerTeacher);

module.exports = router;
