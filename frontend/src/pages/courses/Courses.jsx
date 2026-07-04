import { useEffect, useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { addCourse, deleteCourse, getCourses, updateCourse } from "../../api/courseApi";
import PageShell from "../../components/ui/PageShell";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";

/* eslint-disable react-hooks/set-state-in-effect */

const initialForm = {
  name: "",
  code: "",
  description: "",
};

const toCourseForm = (course) => ({
  name: course.name || "",
  code: course.code || "",
  description: course.description || "",
});

const validateCourse = (form) => {
  if (!form.name.trim()) return "Course name is required";
  if (!form.code.trim()) return "Course code is required";
  if (!/^[A-Za-z0-9_-]{2,20}$/.test(form.code.trim())) return "Course code must be 2-20 letters, numbers, dash, or underscore";
  return "";
};

function Courses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCourses = async () => {
    try {
      const res = await getCourses();
      setCourses(res.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Courses not loaded");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return courses;
    return courses.filter((course) =>
      [course.name, course.code, course.description, course.semester?.name].some((value) =>
        String(value || "").toLowerCase().includes(term),
      ),
    );
  }, [courses, search]);

  const openAdd = () => {
    setEditing(null);
    setForm(initialForm);
    setOpen(true);
  };

  const openEdit = (course) => {
    setEditing(course);
    setForm(toCourseForm(course));
    setOpen(true);
  };

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validation = validateCourse(form);
    if (validation) {
      toast.error(validation);
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form, code: form.code.trim().toUpperCase() };
      if (editing) {
        await updateCourse(editing._id, payload);
      } else {
        await addCourse(payload);
      }
      setOpen(false);
      setEditing(null);
      setForm(initialForm);
      toast.success(editing ? "Course updated" : "Course added");
      loadCourses();
    } catch (error) {
      toast.error(error.response?.data?.message || (editing ? "Course not updated" : "Course not added"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (course) => {
    if (!window.confirm(`Delete ${course.name}? This also removes course subjects.`)) return;
    try {
      await deleteCourse(course._id);
      toast.success("Course deleted");
      loadCourses();
    } catch (error) {
      toast.error(error.response?.data?.message || "Course not deleted");
    }
  };

  return (
    <PageShell
      title="Courses"
      subtitle="Admin CRUD with validation: add, edit, search, and delete courses."
      actions={
        <button type="button" onClick={openAdd} className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white hover:bg-indigo-400">
          <Plus size={18} />
          Add
        </button>
      }
    >
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <label className="mb-5 flex max-w-md items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3">
          <Search size={18} className="text-[var(--muted)]" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} className="h-11 w-full bg-transparent text-sm outline-none" placeholder="Search courses" />
        </label>

        {loading ? (
          <Loader />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="text-[var(--muted)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="py-3 font-medium">Course</th>
                  <th className="py-3 font-medium">Code</th>
                  <th className="py-3 font-medium">Subjects</th>
                  <th className="py-3 font-medium">Description</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((course) => (
                  <tr key={course._id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-4 font-medium">{course.name}</td>
                    <td className="py-4 text-[var(--muted)]">{course.code}</td>
                    <td className="py-4 text-[var(--muted)]">{course.subjects?.length || 0}</td>
                    <td className="max-w-sm truncate py-4 text-[var(--muted)]">{course.description || "-"}</td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button type="button" onClick={() => openEdit(course)} className="grid h-9 w-9 place-items-center rounded-lg text-indigo-400 hover:bg-indigo-500/10" aria-label="Edit course" title="Edit course">
                          <Edit3 size={17} />
                        </button>
                        <button type="button" onClick={() => handleDelete(course)} className="grid h-9 w-9 place-items-center rounded-lg text-red-400 hover:bg-red-500/10" aria-label="Delete course" title="Delete course">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length ? <p className="py-8 text-center text-sm text-[var(--muted)]">No courses found.</p> : null}
          </div>
        )}
      </div>

      {open ? (
        <Modal title={editing ? "Edit Course" : "Add Course"} onClose={() => setOpen(false)}>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Course Name</span>
              <input value={form.name} onChange={(event) => updateForm("name", event.target.value)} className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none" required />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Course Code</span>
              <input value={form.code} onChange={(event) => updateForm("code", event.target.value)} className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm uppercase outline-none" required />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Description</span>
              <textarea value={form.description} onChange={(event) => updateForm("description", event.target.value)} className="min-h-24 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] p-3 text-sm outline-none" />
            </label>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-lg border border-[var(--border)] px-4">Cancel</button>
              <button disabled={saving} className="h-10 rounded-lg bg-indigo-500 px-4 font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : editing ? "Update" : "Save"}</button>
            </div>
          </form>
        </Modal>
      ) : null}
    </PageShell>
  );
}

export default Courses;

