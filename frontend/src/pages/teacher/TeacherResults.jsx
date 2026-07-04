import { useEffect, useState } from "react";
import { CheckCircle2, Save, Search } from "lucide-react";
import toast from "react-hot-toast";
import { getExams } from "../../api/examApi";
import { addTeacherMarks, getTeacherClassStudents } from "../../api/teacherPanelApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const fmt = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "";

const TeacherResults = () => {
  const [exams, setExams] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);

  // Step 1: pick exam
  const [selectedExam, setSelectedExam] = useState("");

  // Step 2: filter students by section
  const [sectionFilter, setSectionFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Step 3: marks rows
  const [marks, setMarks] = useState({}); // { studentId: { marksObtained, remarks } }

  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    Promise.all([getExams(), getTeacherClassStudents()])
      .then(([examRes, studRes]) => {
        setExams(examRes.data || []);
        setAllStudents(studRes.data || []);
      })
      .catch((err) => toast.error(err.response?.data?.message || "Data not loaded"))
      .finally(() => setLoadingInit(false));
  }, []);

  // Students visible in the marks table
  const visibleStudents = allStudents.filter((s) => {
    const matchSection = sectionFilter ? (s.section || "").toLowerCase() === sectionFilter.toLowerCase() : true;
    const matchSearch = searchTerm
      ? [s.user?.name, s.rollNumber].some((v) => String(v || "").toLowerCase().includes(searchTerm.toLowerCase()))
      : true;
    return matchSection && matchSearch;
  });

  const exam = exams.find((e) => e._id === selectedExam);

  const setMark = (studentId, field, value) => {
    setMarks((cur) => ({
      ...cur,
      [studentId]: { ...(cur[studentId] || { marksObtained: "", remarks: "" }), [field]: value },
    }));
  };

  const markAll = (value) => {
    const newMarks = { ...marks };
    visibleStudents.forEach((s) => {
      newMarks[s._id] = { ...(newMarks[s._id] || { remarks: "" }), marksObtained: value };
    });
    setMarks(newMarks);
  };

  const handleSave = async () => {
    if (!selectedExam) return toast.error("Please select an exam first");

    const payload = visibleStudents
      .filter((s) => marks[s._id]?.marksObtained !== "" && marks[s._id]?.marksObtained != null)
      .map((s) => ({
        studentId: s._id,
        marksObtained: Number(marks[s._id].marksObtained),
        remarks: marks[s._id]?.remarks || "",
      }));

    if (payload.length === 0) return toast.error("Enter marks for at least one student");

    // Validate marks don't exceed maxMarks
    const maxMarks = exam?.maxMarks ?? Infinity;
    const invalid = payload.find((p) => p.marksObtained > maxMarks || p.marksObtained < 0);
    if (invalid) return toast.error(`Marks must be between 0 and ${maxMarks}`);

    setSaving(true);
    try {
      await addTeacherMarks({ examId: selectedExam, marks: payload });
      toast.success(`Results saved for ${payload.length} student(s)`);
      setSubmitted(true);
      // clear marks for next session
      setMarks({});
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save results");
    } finally {
      setSaving(false);
    }
  };

  const uniqueSections = [...new Set(allStudents.map((s) => s.section).filter(Boolean))].sort();

  if (loadingInit) return <Loader />;

  return (
    <PageShell title="Results" subtitle="Select an exam and enter marks for your students.">

      {/* No exams banner */}
      {exams.length === 0 && (
        <div className="rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-5">
          <p className="font-semibold text-yellow-400">No exams found</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Exams are created by the admin. Ask the admin to add exams from the
            <strong className="text-[var(--text)]"> Admin → Exams</strong> panel, then come back here to enter marks.
          </p>
        </div>
      )}

      {/* Step 1 — Select Exam */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-4 text-base font-semibold">Step 1 — Select Exam</h2>
        <select
          value={selectedExam}
          onChange={(e) => { setSelectedExam(e.target.value); setSubmitted(false); }}
          className="h-11 w-full max-w-md rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
          disabled={exams.length === 0}
        >
          <option value="">{exams.length === 0 ? "No exams available — ask admin to create exams" : "-- Choose an exam --"}</option>
          {exams.map((e) => (
            <option key={e._id} value={e._id}>
              {e.name} — {fmt(e.examDate)} {e.section ? `(Section ${e.section})` : ""}
            </option>
          ))}
        </select>

        {exam && (
          <div className="mt-4 flex flex-wrap gap-4 text-sm text-[var(--muted)]">
            <span>Max Marks: <strong className="text-[var(--text)]">{exam.maxMarks}</strong></span>
            <span>Passing Marks: <strong className="text-[var(--text)]">{exam.passingMarks}</strong></span>
            <span>Type: <strong className="text-[var(--text)] capitalize">{exam.examType?.replace("_", " ")}</strong></span>
          </div>
        )}
      </div>

      {/* Step 2 — Filter Students */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-4 text-base font-semibold">Step 2 — Filter Students</h2>
        <div className="flex flex-wrap gap-3">
          {/* Section filter */}
          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="h-11 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
          >
            <option value="">All Sections</option>
            {uniqueSections.map((sec) => (
              <option key={sec} value={sec}>Section {sec}</option>
            ))}
          </select>

          {/* Name search */}
          <label className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3">
            <Search size={16} className="text-[var(--muted)]" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search student name / roll"
              className="h-11 w-56 bg-transparent text-sm outline-none"
            />
          </label>

          <span className="flex h-11 items-center text-sm text-[var(--muted)]">
            {visibleStudents.length} student(s) shown
          </span>
        </div>
      </div>

      {/* Step 3 — Enter Marks */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-base font-semibold">Step 3 — Enter Marks</h2>
          {visibleStudents.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-[var(--muted)]">Mark all:</span>
              {[0, 50, 100].map((v) => (
                exam && (
                  <button
                    key={v}
                    type="button"
                    onClick={() => markAll(Math.round(((exam?.maxMarks || 100) * v) / 100))}
                    className="rounded-lg border border-[var(--border)] px-3 py-1 text-xs hover:bg-[var(--field)]"
                  >
                    {v}%
                  </button>
                )
              ))}
            </div>
          )}
        </div>

        {visibleStudents.length === 0 ? (
          <p className="py-6 text-center text-sm text-[var(--muted)]">No students match the filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-[var(--muted)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="py-3 font-medium">Student</th>
                  <th className="py-3 font-medium">Roll No</th>
                  <th className="py-3 font-medium">Section</th>
                  <th className="py-3 font-medium">
                    Marks {exam ? `(max ${exam.maxMarks})` : ""}
                  </th>
                  <th className="py-3 font-medium">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {visibleStudents.map((student) => {
                  const m = marks[student._id] || { marksObtained: "", remarks: "" };
                  const percentage = exam && m.marksObtained !== "" ? Math.round((Number(m.marksObtained) / exam.maxMarks) * 100) : null;
                  const pass = percentage != null && percentage >= ((exam.passingMarks / exam.maxMarks) * 100);

                  return (
                    <tr key={student._id} className="border-b border-[var(--border)] last:border-0">
                      <td className="py-3 font-medium">{student.user?.name || "Student"}</td>
                      <td className="py-3 text-[var(--muted)]">{student.rollNumber}</td>
                      <td className="py-3 text-[var(--muted)]">{student.section || "—"}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max={exam?.maxMarks ?? 100}
                            value={m.marksObtained}
                            onChange={(e) => setMark(student._id, "marksObtained", e.target.value)}
                            className="h-9 w-24 rounded-lg border border-[var(--border)] bg-[var(--field)] px-2 text-sm outline-none"
                            placeholder="—"
                          />
                          {percentage != null && (
                            <span className={`text-xs font-semibold ${pass ? "text-emerald-400" : "text-red-400"}`}>
                              {percentage}% {pass ? "P" : "F"}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        <input
                          type="text"
                          value={m.remarks}
                          onChange={(e) => setMark(student._id, "remarks", e.target.value)}
                          className="h-9 w-36 rounded-lg border border-[var(--border)] bg-[var(--field)] px-2 text-sm outline-none"
                          placeholder="Optional"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-4">
          {submitted && (
            <span className="flex items-center gap-2 text-sm text-emerald-400">
              <CheckCircle2 size={16} />
              Results submitted successfully
            </span>
          )}
          <div className="ml-auto">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !selectedExam}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-500 px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              <Save size={16} />
              {saving ? "Saving…" : "Save Results"}
            </button>
          </div>
        </div>
      </div>
    </PageShell>
  );
};

export default TeacherResults;
