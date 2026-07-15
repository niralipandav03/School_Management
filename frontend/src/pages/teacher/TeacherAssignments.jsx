import { useEffect, useState } from "react";
import { Plus, Send } from "lucide-react";
import toast from "react-hot-toast";
import { getClasses, getTeacherAssignments, uploadTeacherAssignment } from "../../api/teacherPanelApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const initialForm = { title: "", description: "", classId: "", section: "", dueDate: "" };

const TeacherAssignments = () => {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [assignments, setAssignments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    getTeacherAssignments()
      .then((res) => setAssignments(res.data || []))
      .catch((err) => toast.error(err.response?.data?.message || "Assignments not loaded"))
      .finally(() => setLoading(false));

    getClasses()
      .then((res) => setClasses(res.data || []))
      .catch(() => {});
  }, []);

  const formSections = classes.find((c) => c._id === form.classId)?.sections || [];

  const updateForm = (field, value) => setForm((c) => ({ ...c, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Title is required");
    if (!form.dueDate) return toast.error("Due date is required");

    setSaving(true);
    try {
      await uploadTeacherAssignment(form);
      // Reload from server so the list reflects exactly what was saved
      const fresh = await getTeacherAssignments();
      setAssignments(fresh.data || []);
      setForm(initialForm);
      setShowForm(false);
      toast.success("Assignment sent to students");
    } catch (error) {
      toast.error(error.response?.data?.message || "Assignment not sent");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageShell
      title="Assignments"
      subtitle="Send assignments to students by class and section."
      actions={
        <button type="button" onClick={() => setShowForm((v) => !v)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500">
          <Plus size={18} /> New Assignment
        </button>
      }
    >
      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="mb-4 text-lg font-semibold">New Assignment</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium">Title *</span>
              <input type="text" value={form.title} onChange={(e) => updateForm("title", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                placeholder="e.g. Chapter 5 Questions" required />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Standard / Class</span>
              <select value={form.classId}
                onChange={(e) => setForm((c) => ({ ...c, classId: e.target.value, section: "" }))}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                <option value="">-- All Classes --</option>
                {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Section</span>
              {formSections.length > 0 ? (
                <select value={form.section} onChange={(e) => updateForm("section", e.target.value)}
                  className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                  <option value="">-- Whole Class --</option>
                  {formSections.map((s) => <option key={s._id} value={s.name}>Section {s.name}</option>)}
                </select>
              ) : (
                <input type="text" value={form.section} onChange={(e) => updateForm("section", e.target.value)}
                  className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                  placeholder="e.g. A (leave blank for whole class)" />
              )}
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Due Date *</span>
              <input type="date" value={form.dueDate} onChange={(e) => updateForm("dueDate", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                required />
            </label>
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium">Description / Instructions</span>
              <textarea value={form.description} onChange={(e) => updateForm("description", e.target.value)}
                className="min-h-24 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] p-3 text-sm outline-none"
                placeholder="Describe the assignment…" />
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="h-10 rounded-lg border border-[var(--border)] px-4 text-sm">Cancel</button>
            <button disabled={saving} className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white disabled:opacity-60">
              <Send size={16} />{saving ? "Sending…" : "Send Assignment"}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-4 text-lg font-semibold">All Assignments</h2>
        {loading ? (
          <Loader />
        ) : assignments.length ? (
          <div className="space-y-3">
            {assignments.map((item) => (
              <div key={item._id} className="flex items-start justify-between rounded-lg bg-[var(--field)] px-4 py-3">
                <div>
                  <p className="font-semibold">{item.title}</p>
                  {item.description && <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p>}
                  {(item.class?.name || item.section) && (
                    <p className="mt-1 text-xs text-blue-500">
                      {item.class?.name || "All Classes"}{item.section ? ` — Section ${item.section}` : ""}
                    </p>
                  )}
                </div>
                <div className="ml-4 shrink-0 text-right">
                  <p className="text-xs text-[var(--muted)]">Due</p>
                  <p className="text-sm font-medium">
                    {item.dueDate ? new Date(item.dueDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--muted)]">No assignments yet.</p>
        )}
      </div>
    </PageShell>
  );
};

export default TeacherAssignments;
