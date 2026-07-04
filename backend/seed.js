const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const User = require("./models/User");
const Teacher = require("./models/Teacher");
const Student = require("./models/Student");
const Parent = require("./models/Parent");
const Course = require("./models/Course");
const Class = require("./models/Class");
const Notification = require("./models/Notification");
const seedClasses = require("./utils/seedClasses");

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  // Seed Classes 1–12 with sections A–D
  await seedClasses();

  // Get Class 10 to assign demo students
  const class10 = await Class.findOne({ name: "Class 10" });
  const class11 = await Class.findOne({ name: "Class 11" });
  const class12 = await Class.findOne({ name: "Class 12" });

  // Admin
  let admin = await User.findOne({ email: "admin@gmail.com" });
  if (!admin) {
    admin = await User.create({ name: "Admin", email: "admin@gmail.com", password: "admin123", role: "admin" });
    console.log("Admin created: admin@gmail.com / admin123");
  } else {
    console.log("Admin already exists");
  }

  // Demo teacher
  let teacherUser = await User.findOne({ email: "teacher@gmail.com" });
  if (!teacherUser) {
    teacherUser = await User.create({ name: "Demo Teacher", email: "teacher@gmail.com", password: "teacher123", role: "teacher" });
    await Teacher.create({ user: teacherUser._id, employeeId: "EMP001", phone: "9876543210", department: "Science", qualification: "M.Sc" });
    console.log("Teacher created: teacher@gmail.com / teacher123");
  }

  // Demo course
  let course = await Course.findOne({ code: "GEN101" });
  if (!course) {
    course = await Course.create({ name: "General Studies", code: "GEN101", description: "Foundation course" });
    console.log("Course created: General Studies (GEN101)");
  }

  // Demo students — assigned to Class 10 & 11
  const studentData = [
    { name: "Alice Sharma",  email: "alice@gmail.com",  rollNumber: "STU001", section: "A", gender: "female", cls: class10 },
    { name: "Bob Patel",     email: "bob@gmail.com",    rollNumber: "STU002", section: "A", gender: "male",   cls: class10 },
    { name: "Carol Singh",   email: "carol@gmail.com",  rollNumber: "STU003", section: "B", gender: "female", cls: class10 },
    { name: "David Kumar",   email: "david@gmail.com",  rollNumber: "STU004", section: "B", gender: "male",   cls: class11 },
    { name: "Eva Nair",      email: "eva@gmail.com",    rollNumber: "STU005", section: "C", gender: "female", cls: class11 },
    { name: "student",       email: "student@gmail.com",rollNumber: "STU006", section: "A", gender: "male",   cls: class10 },
  ];

  for (const s of studentData) {
    const exists = await User.findOne({ email: s.email });
    if (!exists) {
      const user = await User.create({ name: s.name, email: s.email, password: "student123", role: "student" });
      await Student.create({
        user: user._id, rollNumber: s.rollNumber, section: s.section,
        course: course._id, gender: s.gender,
        class: s.cls?._id || null,
      });
      console.log("Student created: " + s.email + " / student123");
    }
  }

  // Demo parent linked to alice and bob
  let parentUser = await User.findOne({ email: "parent@gmail.com" });
  if (!parentUser) {
    parentUser = await User.create({ name: "Demo Parent", email: "parent@gmail.com", password: "parent123", role: "parent" });
    const alice = await Student.findOne({ rollNumber: "STU001" });
    const bob = await Student.findOne({ rollNumber: "STU002" });
    const children = [alice?._id, bob?._id].filter(Boolean);
    await Parent.create({ user: parentUser._id, phone: "9000000001", address: "123 Main St", relation: "father", children });
    console.log("Parent created: parent@gmail.com / parent123 (linked to Alice & Bob)");
  }

  // Welcome notification
  const existing = await Notification.findOne({ title: "Welcome to School Management System" });
  if (!existing) {
    await Notification.create({
      title: "Welcome to School Management System",
      message: "This is your school portal. View exams, attendance, fees, and more.",
      type: "general",
      targetRole: "all",
      sentBy: admin._id,
    });
    console.log("Welcome notification created");
  }

  console.log("\nSeed complete. Demo accounts:");
  console.log("  Admin:   admin@gmail.com   / admin123");
  console.log("  Teacher: teacher@gmail.com / teacher123");
  console.log("  Student: alice@gmail.com   / student123  (Section A)");
  console.log("  Student: bob@gmail.com     / student123  (Section A)");
  console.log("  Student: carol@gmail.com   / student123  (Section B)");
  console.log("  Parent:  parent@gmail.com  / parent123   (Alice & Bob's father)");

  await mongoose.disconnect();
};

seed().catch(function(err) { console.error(err); process.exit(1); });
