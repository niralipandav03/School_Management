import { useEffect, useState } from "react";
import { Edit3, Plus, School, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { addClass, addSection, deleteClass, getClasses, removeSection, updateClass } from "../../api/classApi";
import PageShell from "../../components/ui/PageShell";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";

const inputCls = "h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--field)] px-3 text-sm text-[var(--text)] outline-none focus:border-blue-600 transition-colors";

const currentAcademicYear = () => {
  const y = new Date().getFullYear();
  return `${y}-${String(y + 1).slice(2)}`;
};

const emptyForm = { name: "", academicYear: currentAcademicYear(), sections: [{ name: "A", capacity: 40 }] };

function Classes() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null); // class being edited, or null = add new
  const [form, setForm] = useState(emptyForm);
  const [sectionDraft, setSectionDraft] = useState({}); // { [classId]: { name, capacity } } for inline add-section rows

  const load = () => {
    setLoading(true);
    getClasses()
      .then((res) => setClasses(res.data?.data || []))
      .catch(() => toast.error("Classes not loaded"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (cls) => { setEditing(cls); setForm({ name: cls.name, academicYear: cls.academicYear, sections: [] }); setOpen(true); };

  const setF = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const updateSectionRow = (i, field, value) => {
    setForm((p) => ({ ...p, sections: p.sections.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)) }));
  };
  const addSectionRow = () => setForm((p) => ({ ...p, sections: [...p.sections, { name: "", capacity: 40 }] }));
  const removeSectionRow = (i) => setForm((p) => ({ ...p, sections: p.sections.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Standard name is required (e.g. Class 13)");
    if (!form.academicYear.trim()) return toast.error("Academic year is required (e.g. 2025-26)");

    setSaving(true);
    try {
      if (editing) {
        await updateClass(editing._id, { name: form.name, academicYear: form.academicYear });
        toast.success("Standard updated");
      } else {
        const sections = form.sections.filter((s) => s.name.trim());
        await addClass({ name: form.name, academicYear: form.academicYear, sections });
        toast.success("Standard added");
      }
      setOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save standard");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cls) => {
    if (!window.confirm(`Delete ${cls.name}? This cannot be undone.`)) return;
    try {
      await deleteClass(cls._id);
      toast.success("Standard deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const handleAddSection = async (cls) => {
    const draft = sectionDraft[cls._id] || { name: "", capacity: 40 };
    if (!draft.name.trim()) return toast.error("Section name is required (e.g. A)");
    try {
      await addSection(cls._id, { name: draft.name.trim().toUpperCase(), capacity: Number(draft.capacity) || 40 });
      setSectionDraft((p) => ({ ...p, [cls._id]: { name: "", capacity: 40 } }));
      toast.success("Section added");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add section");
    }
  };

  const handleRemoveSection = async (cls, section) => {
    if (!window.confirm(`Remove Section ${section.name} from ${cls.name}?`)) return;
    try {
      await removeSection(cls._id, section._id);
      toast.success("Section removed");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not remove section");
    }
  };

  if (loading) return <div className="p-8"><Loader /></div>;

  return (
    <PageShell
      title="Standards"
      subtitle="Manage classes (Standards) and their sections."
      actions={
        <button onClick={openAdd}
          className="inline-flex h-9 items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-600 transition-colors">
          <Plus size={16} /> Add Standard
        </button>
      }
    >
      {classes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <School size={44} className="text-[var(--muted)]" />
          <p className="font-bold text-[var(--text)]">No Standards Yet</p>
          <p className="text-sm text-[var(--muted)]">Click "Add Standard" to create your first class.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls) => (
            <div key={cls._id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-[var(--text)]">{cls.name}</p>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{cls.academicYear}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(cls)} className="h-8 w-8 grid place-items-center rounded-lg text-blue-500 hover:bg-blue-600/10 transition-colors">
                    <Edit3 size={14} />
                  </button>
                  <button onClick={() => handleDelete(cls)} className="h-8 w-8 grid place-items-center rounded-lg text-red-400 hover:bg-red-500/10 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {cls.sections.length === 0 && <span className="text-xs text-[var(--muted)]">No sections yet</span>}
                {cls.sections.map((sec) => (
                  <span key={sec._id}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600/10 border border-blue-600/15 px-2 py-0.5 text-[11px] font-bold text-blue-500">
                    Sec {sec.name} · {sec.capacity}
                    <button onClick={() => handleRemoveSection(cls, sec)} className="hover:text-red-400 transition-colors">
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2 mt-auto pt-2 border-t border-[var(--border)]">
                <input value={sectionDraft[cls._id]?.name || ""}
                  onChange={(e) => setSectionDraft((p) => ({ ...p, [cls._id]: { ...p[cls._id], name: e.target.value } }))}
                  placeholder="e.g. E" maxLength={2}
                  className="h-9 w-16 rounded-lg border border-[var(--border)] bg-[var(--field)] px-2 text-sm text-[var(--text)] outline-none focus:border-blue-600 transition-colors" />
                <input type="number" min={1} value={sectionDraft[cls._id]?.capacity ?? 40}
                  onChange={(e) => setSectionDraft((p) => ({ ...p, [cls._id]: { ...p[cls._id], capacity: e.target.value } }))}
                  placeholder="Capacity"
                  className="h-9 w-20 rounded-lg border border-[var(--border)] bg-[var(--field)] px-2 text-sm text-[var(--text)] outline-none focus:border-blue-600 transition-colors" />
                <button onClick={() => handleAddSection(cls)}
                  className="h-9 flex-1 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)] hover:border-blue-600/30 transition-colors">
                  + Add Section
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <Modal title={editing ? "Edit Standard" : "Add New Standard"} onClose={() => setOpen(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--text)]">Standard Name *</span>
              <input value={form.name} onChange={(e) => setF("name", e.target.value)} required
                className={inputCls} placeholder="e.g. Class 13" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--text)]">Academic Year *</span>
              <input value={form.academicYear} onChange={(e) => setF("academicYear", e.target.value)} required
                className={inputCls} placeholder="e.g. 2025-26" />
            </label>

            {!editing && (
              <div>
                <span className="mb-1.5 block text-sm font-medium text-[var(--text)]">Sections</span>
                <div className="space-y-2">
                  {form.sections.map((s, i) => (
                    <div key={i} className="flex gap-2">
                      <input value={s.name} onChange={(e) => updateSectionRow(i, "name", e.target.value)}
                        placeholder="e.g. A" maxLength={2} className={`${inputCls} flex-1`} />
                      <input type="number" min={1} value={s.capacity} onChange={(e) => updateSectionRow(i, "capacity", e.target.value)}
                        placeholder="Capacity" className={`${inputCls} w-28`} />
                      <button type="button" onClick={() => removeSectionRow(i)}
                        className="h-10 w-10 shrink-0 grid place-items-center rounded-xl border border-[var(--border)] text-red-400 hover:bg-red-500/10 transition-colors">
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addSectionRow}
                  className="mt-2 text-xs font-semibold text-blue-500 hover:underline">
                  + Add another section
                </button>
              </div>
            )}

            {editing && (
              <p className="text-xs text-[var(--muted)]">Manage sections for this standard from its card after saving.</p>
            )}

            <div className="flex justify-end gap-3 pt-2 border-t border-[var(--border)]">
              <button type="button" onClick={() => setOpen(false)}
                className="h-10 rounded-xl border border-[var(--border)] px-5 text-sm text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--field)] transition-colors">
                Cancel
              </button>
              <button disabled={saving}
                className="h-10 rounded-xl bg-blue-700 px-6 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-60 transition-colors">
                {saving ? "Saving…" : editing ? "Update Standard" : "Add Standard"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </PageShell>
  );
}

export default Classes;
