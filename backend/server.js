const path = require("path");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");
const seedClasses = require("./utils/seedClasses");

dotenv.config();

const app = express();

app.use(cors());
// Raised from the 100kb default so base64-encoded profile photo uploads (up to ~2MB) fit in the request body.
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "School Management API is running" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/students", require("./routes/studentRoutes"));
app.use("/api/teachers", require("./routes/teacherRoutes"));
app.use("/api/courses", require("./routes/courseRoutes"));
app.use("/api/classes", require("./routes/classRoutes"));
app.use("/api/attendance", require("./routes/attendanceRoutes"));
app.use("/api/fees", require("./routes/feeRoutes"));
app.use("/api/exams", require("./routes/examRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));
app.use("/api/reports", require("./routes/reportRoutes"));
app.use("/api/parents", require("./routes/parentRoutes"));
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

const start = async () => {
  await connectDB();

  // One-time migration: drop the old global unique index on rollNumber so the
  // new compound (rollNumber + section) index can take over.
  try {
    const mongoose = require("mongoose");
    await mongoose.connection.collection("students").dropIndex("rollNumber_1");
    console.log("Migrated: dropped old rollNumber_1 unique index");
  } catch {
    // Index already gone — nothing to do
  }

  // Auto-seed Classes 1–12 with Sections A–D if not present
  await seedClasses();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
};

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
