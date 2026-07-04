const Exam = require("../models/Exam");
const Result = require("../models/Result");
const Student = require("../models/Student");
const Course = require("../models/Course");
const { calculateGrade } = require("../utils/gradeCalculator");
const resolveCourse = require("../utils/resolveCourse");
const resolveClass = require("../utils/resolveClass");
const resolveSubject = require("../utils/resolveSubject");
const resolveStudent = require("../utils/resolveStudent");

const parseExamInput = async (body) => {
  const name = body.name || body.examName;
  const examDate = body.examDate || body.date;

  if (!name || !examDate) {
    return {
      error: {
        status: 400,
        message: "Required: name (or examName), examDate (or date)",
        example: {
          name: "Mid Term Exam",
          courseCode: "BCA101",
          examDate: "2026-06-15",
          maxMarks: 100,
          examType: "midterm",
        },
      },
    };
  }

  let course = null;
  const courseInput = body.courseId || body.course || body.courseCode;
  if (courseInput) {
    course = await resolveCourse(courseInput);
    if (!course) {
      const samples = await Course.find().select("name code").limit(5).lean();
      return {
        error: {
          status: 400,
          message: `Course not found: "${courseInput}". Create it first via POST /api/courses or omit the course field`,
          sampleCourses: samples,
        },
      };
    }
  }

  let schoolClass = null;
  const classInput = body.classId || body.class;
  if (classInput) {
    schoolClass = await resolveClass(classInput);
    if (!schoolClass) {
      return { error: { status: 400, message: `Class not found: ${classInput}` } };
    }
  }

  let subject = null;
  const subjectInput = body.subjectId || body.subject || body.subjectCode;
  if (subjectInput) {
    subject = await resolveSubject(subjectInput, course?._id);
    if (!subject) {
      return { error: { status: 400, message: `Subject not found: ${subjectInput}` } };
    }
  }

  return {
    payload: {
      name,
      examDate,
      course: course?._id,
      class: schoolClass?._id,
      subject: subject?._id,
      section: body.section,
      maxMarks: body.maxMarks ?? 100,
      passingMarks: body.passingMarks ?? 40,
      examType: body.examType || "unit_test",
    },
  };
};

const createExam = async (req, res) => {
  const parsed = await parseExamInput(req.body);
  if (parsed.error) {
    return res.status(parsed.error.status).json({
      success: false,
      message: parsed.error.message,
      ...(parsed.error.example && { example: parsed.error.example }),
      ...(parsed.error.sampleCourses && { sampleCourses: parsed.error.sampleCourses }),
    });
  }

  const exam = await Exam.create({ ...parsed.payload, createdBy: req.user._id });
  const populated = await Exam.findById(exam._id)
    .populate("course", "name code")
    .populate("subject", "name code")
    .populate("class", "name");
  res.status(201).json({ success: true, data: populated });
};

const getExams = async (req, res) => {
  const filter = {};
  if (req.query.classId) filter.class = req.query.classId;
  if (req.query.courseId || req.query.course || req.query.courseCode) {
    const course = await resolveCourse(
      req.query.courseId || req.query.course || req.query.courseCode
    );
    if (course) filter.course = course._id;
  }

  const exams = await Exam.find(filter)
    .populate("course", "name")
    .populate("subject", "name")
    .populate("class", "name")
    .sort({ examDate: -1 });
  res.json({ success: true, count: exams.length, data: exams });
};

const getExamById = async (req, res) => {
  const exam = await Exam.findById(req.params.id)
    .populate("course")
    .populate("subject")
    .populate("class");
  if (!exam) {
    return res.status(404).json({ success: false, message: "Exam not found" });
  }
  res.json({ success: true, data: exam });
};

const updateExam = async (req, res) => {
  const updates = { ...req.body };
  if (req.body.name || req.body.examName) updates.name = req.body.name || req.body.examName;
  if (req.body.examDate || req.body.date) updates.examDate = req.body.examDate || req.body.date;

  const courseInput = req.body.courseId || req.body.course || req.body.courseCode;
  if (courseInput) {
    const course = await resolveCourse(courseInput);
    if (!course) {
      return res.status(404).json({ success: false, message: `Course not found: ${courseInput}` });
    }
    updates.course = course._id;
  }

  const classInput = req.body.classId || req.body.class;
  if (classInput) {
    const schoolClass = await resolveClass(classInput);
    if (!schoolClass) {
      return res.status(404).json({ success: false, message: `Class not found: ${classInput}` });
    }
    updates.class = schoolClass._id;
  }

  delete updates.courseId;
  delete updates.courseCode;
  delete updates.classId;
  delete updates.examName;
  delete updates.date;

  let exam = await Exam.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!exam) {
    return res.status(404).json({ success: false, message: "Exam not found" });
  }
  exam = await Exam.findById(exam._id)
    .populate("course", "name code")
    .populate("subject", "name code")
    .populate("class", "name");
  res.json({ success: true, data: exam });
};

const deleteExam = async (req, res) => {
  await Exam.findByIdAndDelete(req.params.id);
  await Result.deleteMany({ exam: req.params.id });
  res.json({ success: true, message: "Exam deleted" });
};

const saveMarksForExam = async (examId, marksList) => {
  const exam = await Exam.findById(examId);
  if (!exam) {
    return { error: { status: 404, message: "Exam not found" } };
  }

  const results = [];
  for (const entry of marksList) {
    const student = await resolveStudent(entry.studentId || entry.rollNumber);
    if (!student) {
      return {
        error: {
          status: 404,
          message: `Student not found: ${entry.studentId || entry.rollNumber}`,
        },
      };
    }

    const marksObtained = entry.marksObtained ?? entry.marks;
    if (marksObtained == null) {
      return { error: { status: 400, message: "Each entry needs marks or marksObtained" } };
    }

    const percentage = (marksObtained / exam.maxMarks) * 100;
    const result = await Result.findOneAndUpdate(
      { exam: examId, student: student._id },
      {
        marksObtained,
        percentage: Math.round(percentage * 100) / 100,
        grade: calculateGrade(percentage),
        remarks: entry.remarks,
      },
      { upsert: true, new: true }
    );
    results.push(result);
  }

  return { exam, results };
};

const uploadMarks = async (req, res) => {
  const { marks } = req.body;
  if (!marks?.length) {
    return res.status(400).json({
      success: false,
      message: "Send marks: [{ studentId, marksObtained }]",
    });
  }

  const outcome = await saveMarksForExam(req.params.id, marks);
  if (outcome.error) {
    return res.status(outcome.error.status).json({ success: false, message: outcome.error.message });
  }
  res.json({ success: true, data: outcome.results });
};

const uploadMarksFlexible = async (req, res) => {
  let exam = null;
  const examId = req.body.examId;

  if (examId) {
    exam = await Exam.findById(examId);
  } else if (req.body.examName) {
    exam = await Exam.findOne({ name: new RegExp(`^${req.body.examName}$`, "i") }).sort({
      examDate: -1,
    });
  } else if (req.body.subject || req.body.subjectCode) {
    const subject = await resolveSubject(req.body.subject || req.body.subjectCode);
    if (subject) {
      exam = await Exam.findOne({ subject: subject._id }).sort({ examDate: -1 });
    }
  }

  if (!exam) {
    return res.status(400).json({
      success: false,
      message: "Exam not found. Send examId, examName, or subject (must match an existing exam)",
      hint: "Create exam first: POST /api/exams — or use POST /api/exams/<examId>/marks",
    });
  }

  let marksList = req.body.marks;
  if (!Array.isArray(marksList)) {
    const marksObtained = req.body.marksObtained ?? req.body.marks;
    if ((req.body.studentId || req.body.rollNumber) && marksObtained != null) {
      marksList = [
        {
          studentId: req.body.studentId || req.body.rollNumber,
          marksObtained,
          remarks: req.body.remarks,
        },
      ];
    }
  }

  if (!marksList?.length) {
    return res.status(400).json({
      success: false,
      message: "Send { studentId, marks } or { marks: [{ studentId, marksObtained }] }",
      example: {
        examId: "<exam_mongodb_id>",
        studentId: "STU001",
        marks: 85,
      },
    });
  }

  const outcome = await saveMarksForExam(exam._id, marksList);
  if (outcome.error) {
    return res.status(outcome.error.status).json({ success: false, message: outcome.error.message });
  }

  res.json({
    success: true,
    data: { exam: { _id: exam._id, name: exam.name }, results: outcome.results },
  });
};

const getExamResults = async (req, res) => {
  const results = await Result.find({ exam: req.params.id })
    .populate("student", "rollNumber")
    .populate({ path: "student", populate: { path: "user", select: "name" } })
    .sort({ marksObtained: -1 });
  res.json({ success: true, data: results });
};

const getReportCard = async (req, res) => {
  const student = await Student.findById(req.params.studentId)
    .populate("user", "name")
    .populate("class", "name")
    .populate("course", "name");

  const results = await Result.find({ student: req.params.studentId })
    .populate({ path: "exam", populate: ["subject", "course"] });

  const summary = {
    totalExams: results.length,
    averagePercentage:
      results.length > 0
        ? Math.round(
            results.reduce((s, r) => s + r.percentage, 0) / results.length
          )
        : 0,
    overallGrade: calculateGrade(
      results.length > 0
        ? results.reduce((s, r) => s + r.percentage, 0) / results.length
        : 0
    ),
  };

  res.json({ success: true, data: { student, results, summary } });
};

module.exports = {
  createExam,
  getExams,
  getExamById,
  updateExam,
  deleteExam,
  uploadMarks,
  uploadMarksFlexible,
  getExamResults,
  getReportCard,
};
