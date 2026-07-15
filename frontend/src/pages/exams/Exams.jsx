import { useEffect, useMemo, useState } from "react";
import { BookOpen, Pencil, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { addExam, deleteExam, getExams, updateExam } from "../../api/examApi";
import { getClasses } from "../../api/studentApi";
import { getCourses } from "../../api/courseApi";
import { useAuth } from "../../context/AuthContext";
import PageShell from "../../components/ui/PageShell";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";

const EMPTY_FORM = {
  name: "",
  examDate: "",
  maxMarks: 100,
  passingMarks: 40,
  examType: "unit_test",
  classId: "",
  subject: "",
  section: "",
  description: "",
};

const EXAM_TYPES = [
  { value: "unit_test", label: "Unit Test" },
  { value: "midterm", label: "Midterm" },
  { value: "final", label: "Final" },
  { value: "practical", label: "Practical" },
  { value: "assignment", label: "Assignment" },
];

const fmt = (date) =>
  date ? new Date(date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

const typeLabel = (t) => EXAM_TYPES.find((e) => e.value === t)?.label || t;

function Exams() {
  const { user } = useAuth();
  const role = user?.role || "student"; // admin | teacher | student

  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // exam object being edited, or null = add new
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getExams()
      .then((res) => setExams(res.data || []))
      .catch((err) => toast.error(err.response?.data?.message || "Exams not loaded"))
      .finally(() => setLoading(false));

    getClasses()
      .then((res) => setClasses(res.data?.data || []))
      .catch(() => {});

    getCourses()
      .then((res) => {
        const courses = res.data || [];
        setSubjects(courses.flatMap((c) => (c.subjects || []).map((s) => ({ ...s, courseName: c.name }))));
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return exams;
    return exams.filter((e) =>
      [e.name, e.examType, e.section, e.course?.name, e.subject?.name, e.class?.name].some((v) =>
        String(v || "").toLowerCase().includes(term),
      ),
    );
  }, [exams, search]);

  const upcomingCount = useMemo(() => exams.filter((e) => new Date(e.examDate) >= new Date()).length, [exams]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (exam) => {
    setEditing(exam);
    setForm({
      name: exam.name || "",
      examDate: exam.examDate ? exam.examDate.slice(0, 10) : "",
      maxMarks: exam.maxMarks ?? 100,
      passingMarks: exam.passingMarks ?? 40,
      examType: exam.examType || "unit_test",
      classId: exam.class?._id || "",
      subject: exam.subject?._id || "",
      section: exam.section || "",
      description: exam.description || "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  const upd = (field, value) => setForm((c) => ({ ...c, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Exam name is required");
    if (!form.examDate) return toast.error("Exam date is required");
    setSaving(true);
    try {
      const payload = {
        ...form,
        maxMarks: Number(form.maxMarks),
        passingMarks: Number(form.passingMarks),
        classId: form.classId || undefined,
        subject: form.subject || undefined,
      };
      if (editing) {
        const res = await updateExam(editing._id, payload);
        setExams((cur) => cur.map((ex) => (ex._id === editing._id ? res.data : ex)));
        toast.success("Exam updated");
      } else {
        const res = await addExam(payload);
        setExams((cur) => [res.data, ...cur]);
        toast.success("Exam added");
      }
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save exam");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this exam?")) return;
    try {
      await deleteExam(id);
      setExams((cur) => cur.filter((e) => e._id !== id));
      toast.success("Exam deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Exam not deleted");
    }
  };

  const canCreate = role === "admin" || role === "teacher";
  const canEdit = role === "admin" || role === "teacher";
  const canDelete = role === "admin";

  return (
    <PageShell
      title="Exams"
      subtitle={
        role === "student"
          ? "View all scheduled exams."
          : role === "teacher"
          ? "Create and manage exams for your classes."
          : "Manage all exams — add, edit or delete."
      }
      actions={
        canCreate ? (
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500"
          >
            <Plus size={18} /> Add Exam
          </button>
        ) : null
      }
    >
      {/* Stats row */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total Exams", exams.length, "text-[var(--text)]"],
          ["Upcoming", upcomingCount, "text-blue-500"],
          ["Past", exams.length - upcomingCount, "text-[var(--muted)]"],
        ].map(([label, count, cls]) => (
          <div key={label} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--muted)]">{label}</p>
            <h2 className={`mt-2 text-3xl font-bold ${cls}`}>{count}</h2>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <label className="mb-5 flex max-w-md items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3">
          <Search size={18} className="text-[var(--muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full bg-transparent text-sm outline-none"
            placeholder="Search exams…"
          />
        </label>

        {loading ? (
          <Loader />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="text-[var(--muted)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="py-3 font-medium">Exam Name</th>
                  <th className="py-3 font-medium">Standard</th>
                  <th className="py-3 font-medium">Subject</th>
                  <th className="py-3 font-medium">Date</th>
                  <th className="py-3 font-medium">Type</th>
                  <th className="py-3 font-medium">Marks</th>
                  <th className="py-3 font-medium">Section</th>
                  <th className="py-3 font-medium">Status</th>
                  {(canEdit || canDelete) && <th className="py-3 font-medium">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((exam) => {
                  const isUpcoming = new Date(exam.examDate) >= new Date();
                  return (
                    <tr key={exam._id} className="border-b border-[var(--border)] last:border-0">
                      <td className="py-4 font-medium">{exam.name}</td>
                      <td className="py-4 text-[var(--muted)]">{exam.class?.name || "—"}</td>
                      <td className="py-4 text-[var(--muted)]">{exam.subject?.name || "—"}</td>
                      <td className="py-4 text-[var(--muted)]">{fmt(exam.examDate)}</td>
                      <td className="py-4 text-[var(--muted)]">{typeLabel(exam.examType)}</td>
                      <td className="py-4 text-[var(--muted)]">
                        {exam.passingMarks ?? "—"} / {exam.maxMarks ?? "—"}
                      </td>
                      <td className="py-4 text-[var(--muted)]">{exam.section || "All"}</td>
                      <td className="py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isUpcoming
                              ? "bg-blue-600/15 text-blue-500"
                              : "bg-[var(--field)] text-[var(--muted)]"
                          }`}
                        >
                          {isUpcoming ? "Upcoming" : "Past"}
                        </span>
                      </td>
                      {(canEdit || canDelete) && (
                        <td className="py-4">
                          <div className="flex items-center gap-1">
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => openEdit(exam)}
                                className="grid h-9 w-9 place-items-center rounded-lg text-blue-500 hover:bg-blue-600/10"
                                title="Edit exam"
                              >
                                <Pencil size={16} />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => handleDelete(exam._id)}
                                className="grid h-9 w-9 place-items-center rounded-lg text-red-400 hover:bg-red-500/10"
                                title="Delete exam"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!filtered.length && (
              <div className="flex flex-col items-center gap-3 py-12">
                <BookOpen size={40} className="text-[var(--muted)]" />
                <p className="text-sm text-[var(--muted)]">No exams found.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      {modalOpen && (
        <Modal title={editing ? "Edit Exam" : "Add Exam"} onClose={closeModal}>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-2 block text-sm font-medium">Exam Name *</span>
              <input
                value={form.name}
                onChange={(e) => upd("name", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                placeholder="e.g. Mathematics Midterm"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Exam Date *</span>
              <input
                type="date"
                value={form.examDate}
                onChange={(e) => upd("examDate", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Exam Type</span>
              <select
                value={form.examType}
                onChange={(e) => upd("examType", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
              >
                {EXAM_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Standard / Class</span>
              <select
                value={form.classId}
                onChange={(e) => upd("classId", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
              >
                <option value="">-- Select Standard --</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Subject</span>
              <select
                value={form.subject}
                onChange={(e) => upd("subject", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
              >
                <option value="">-- Select Subject --</option>
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>{s.name} ({s.courseName})</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Max Marks</span>
              <input
                type="number"
                min="1"
                value={form.maxMarks}
                onChange={(e) => upd("maxMarks", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Passing Marks</span>
              <input
                type="number"
                min="0"
                value={form.passingMarks}
                onChange={(e) => upd("passingMarks", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium">Section</span>
              <input
                value={form.section}
                onChange={(e) => upd("section", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                placeholder="e.g. A or leave blank for all"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-2 block text-sm font-medium">Description</span>
              <textarea
                value={form.description}
                onChange={(e) => upd("description", e.target.value)}
                className="min-h-16 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] p-3 text-sm outline-none"
                placeholder="Syllabus, instructions, etc."
              />
            </label>

            <div className="flex justify-end gap-3 sm:col-span-2">
              <button type="button" onClick={closeModal} className="h-10 rounded-lg border border-[var(--border)] px-4 text-sm">
                Cancel
              </button>
              <button
                disabled={saving}
                className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Saving…" : editing ? "Update" : "Add Exam"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </PageShell>
  );
}

export default Exams;
