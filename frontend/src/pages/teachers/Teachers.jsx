import { useEffect, useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { addTeacher, deleteTeacher, getTeachers, updateTeacher } from "../../api/teacherApi";
import { getClasses } from "../../api/studentApi";
import PageShell from "../../components/ui/PageShell";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";

const DEPARTMENTS = [
  "Mathematics", "Science", "Physics", "Chemistry", "Biology",
  "English", "Hindi", "Social Studies", "History", "Geography",
  "Computer Science", "Physical Education", "Arts", "Music",
  "Commerce", "Economics", "Accountancy", "Business Studies",
];

const initialForm = {
  name: "",
  email: "",
  password: "teacher@123",
  phone: "",
  qualification: "",
  department: "",
  classId: "",
  address: "",
  isActive: true,
};

const toTeacherForm = (teacher) => ({
  name: teacher.user?.name || "",
  email: teacher.user?.email || "",
  password: "",
  phone: teacher.phone || "",
  qualification: teacher.qualification || "",
  department: teacher.department || "",
  classId: teacher.classTeacherOf?._id || "",
  address: teacher.address || "",
  isActive: teacher.user?.isActive !== false,
});

const validateTeacher = (form, isEdit) => {
  if (!form.name.trim()) return "Teacher name is required";
  if (!/^\S+@\S+\.\S+$/.test(form.email)) return "Valid email is required";
  if (!isEdit && form.password.length < 6) return "Password must be at least 6 characters";
  if (form.phone && !/^\d{10}$/.test(form.phone)) return "Phone number must be exactly 10 digits";
  return "";
};

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState("");
  const [activeClass, setActiveClass] = useState("all");
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadTeachers = async () => {
    try {
      const res = await getTeachers();
      setTeachers(res.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Teachers not loaded");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeachers();
    getClasses()
      .then((res) => setClasses(res.data?.data || []))
      .catch(() => {});
  }, []);

  const classFiltered = useMemo(() => {
    if (activeClass === "all") return teachers;
    return teachers.filter((t) => t.classTeacherOf?._id === activeClass);
  }, [teachers, activeClass]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return classFiltered;
    return classFiltered.filter((t) =>
      [t.user?.name, t.user?.email, t.employeeId, t.department, t.qualification, t.phone].some(
        (v) => String(v || "").toLowerCase().includes(term)
      )
    );
  }, [classFiltered, search]);

  const classCounts = useMemo(() => {
    const map = {};
    teachers.forEach((t) => {
      const id = t.classTeacherOf?._id || "unassigned";
      map[id] = (map[id] || 0) + 1;
    });
    return map;
  }, [teachers]);

  const openAdd = () => { setEditing(null); setForm(initialForm); setOpen(true); };
  const openEdit = (t) => { setEditing(t); setForm(toTeacherForm(t)); setOpen(true); };
  const updateForm = (field, value) => setForm((c) => ({ ...c, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validateTeacher(form, Boolean(editing));
    if (err) return toast.error(err);

    setSaving(true);
    try {
      const payload = { ...form };
      if (editing) delete payload.password;
      if (!payload.phone) delete payload.phone;

      if (editing) {
        await updateTeacher(editing._id, payload);
      } else {
        await addTeacher(payload);
      }
      setOpen(false);
      setEditing(null);
      setForm(initialForm);
      toast.success(editing ? "Teacher updated" : "Teacher added");
      loadTeachers();
    } catch (error) {
      toast.error(error.response?.data?.message || (editing ? "Teacher not updated" : "Teacher not added"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (teacher) => {
    if (!window.confirm(`Delete ${teacher.user?.name || "this teacher"}?`)) return;
    try {
      await deleteTeacher(teacher._id);
      toast.success("Teacher deleted");
      loadTeachers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Teacher not deleted");
    }
  };

  return (
    <PageShell
      title="Teachers"
      subtitle="Manage teacher records. Employee ID is auto-generated on creation."
      actions={
        <button type="button" onClick={openAdd} className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500">
          <Plus size={18} /> Add Teacher
        </button>
      }
    >
      {/* ══ CLASSWISE TABS (1–12 + All) ══ */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-[var(--muted)]">Class Teacher Of</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setActiveClass("all")}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
              activeClass === "all" ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
            }`}>
            All Teachers
            <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${activeClass === "all" ? "bg-white/20 text-white" : "bg-[var(--field)] text-[var(--muted)]"}`}>{teachers.length}</span>
          </button>
          {classes.map((cls) => (
            <button key={cls._id} onClick={() => setActiveClass(cls._id)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                activeClass === cls._id ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
              }`}>
              {cls.name}
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${activeClass === cls._id ? "bg-white/20 text-white" : "bg-[var(--field)] text-[var(--muted)]"}`}>{classCounts[cls._id] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <label className="mb-5 flex max-w-md items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3">
          <Search size={18} className="text-[var(--muted)]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="h-11 w-full bg-transparent text-sm outline-none" placeholder="Search teachers" />
        </label>

        {loading ? (
          <Loader />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="text-[var(--muted)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="py-3 font-medium">Name</th>
                  <th className="py-3 font-medium">Employee ID</th>
                  <th className="py-3 font-medium">Standard</th>
                  <th className="py-3 font-medium">Phone</th>
                  <th className="py-3 font-medium">Department</th>
                  <th className="py-3 font-medium">Qualification</th>
                  <th className="py-3 font-medium">Status</th>
                  <th className="py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((teacher) => (
                  <tr key={teacher._id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-blue-600/15 flex items-center justify-center shrink-0">
                          <span className="text-[11px] font-bold text-blue-600">
                            {(teacher.user?.name || "T").split(" ").map(n => n[0]).join("").slice(0,2).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{teacher.user?.name || "No name"}</p>
                          <p className="text-xs text-[var(--muted)]">{teacher.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 text-[var(--muted)]">{teacher.employeeId || "—"}</td>
                    <td className="py-4">
                      {teacher.classTeacherOf?.name
                        ? <span className="rounded-lg bg-blue-600/10 border border-blue-600/15 px-2.5 py-1 text-xs font-bold text-blue-500">{teacher.classTeacherOf.name}</span>
                        : <span className="text-[var(--muted)]">—</span>}
                    </td>
                    <td className="py-4 text-[var(--muted)]">{teacher.phone || "—"}</td>
                    <td className="py-4 text-[var(--muted)]">{teacher.department || "—"}</td>
                    <td className="py-4 text-[var(--muted)]">{teacher.qualification || "—"}</td>
                    <td className="py-4">
                      <span className={`rounded-lg px-3 py-1 text-xs font-semibold ${teacher.user?.isActive === false ? "bg-red-500/12 text-red-400" : "bg-emerald-500/12 text-emerald-400"}`}>
                        {teacher.user?.isActive === false ? "Inactive" : "Active"}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex gap-2">
                        <button type="button" onClick={() => openEdit(teacher)} className="grid h-9 w-9 place-items-center rounded-lg text-blue-500 hover:bg-blue-600/10" title="Edit">
                          <Edit3 size={17} />
                        </button>
                        <button type="button" onClick={() => handleDelete(teacher)} className="grid h-9 w-9 place-items-center rounded-lg text-red-400 hover:bg-red-500/10" title="Delete">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length && <p className="py-8 text-center text-sm text-[var(--muted)]">No teachers found.</p>}
          </div>
        )}
      </div>

      {open && (
        <Modal title={editing ? "Edit Teacher" : "Add Teacher"} onClose={() => setOpen(false)}>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">

            {/* Name */}
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Full Name *</span>
              <input type="text" value={form.name} onChange={(e) => updateForm("name", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none" required />
            </label>

            {/* Email */}
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Email *</span>
              <input type="email" value={form.email} onChange={(e) => updateForm("email", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none" required />
            </label>

            {/* Department dropdown */}
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Department</span>
              <select value={form.department} onChange={(e) => updateForm("department", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                <option value="">Select Department</option>
                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>

            {/* Class Teacher Of */}
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Class Teacher Of (Standard)</span>
              <select value={form.classId} onChange={(e) => updateForm("classId", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                <option value="">-- None --</option>
                {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </label>

            {/* Phone */}
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Phone (10 digits)</span>
              <input type="tel" value={form.phone} onChange={(e) => updateForm("phone", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                maxLength={10} placeholder="Optional" />
            </label>

            {/* Qualification */}
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Qualification</span>
              <input type="text" value={form.qualification} onChange={(e) => updateForm("qualification", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                placeholder="e.g. M.Sc, B.Ed" />
            </label>

            {/* Status */}
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Status</span>
              <select value={String(form.isActive)} onChange={(e) => updateForm("isActive", e.target.value === "true")}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </label>

            {/* Password (add only) */}
            {!editing && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Initial Password *</span>
                <input type="password" value={form.password} onChange={(e) => updateForm("password", e.target.value)}
                  className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none" required />
              </label>
            )}

            {/* Address */}
            <label className={`block ${!editing ? "" : "sm:col-span-2"}`}>
              <span className="mb-2 block text-sm font-medium">Address</span>
              <textarea value={form.address} onChange={(e) => updateForm("address", e.target.value)}
                className="min-h-20 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] p-3 text-sm outline-none" />
            </label>

            {/* Note about employee ID */}
            <div className="sm:col-span-2 rounded-lg bg-blue-600/10 border border-blue-600/20 px-4 py-2.5">
              <p className="text-[12px] text-blue-400">Employee ID is auto-generated after saving (e.g. EMP-2026-00001)</p>
            </div>

            <div className="flex justify-end gap-3 sm:col-span-2">
              <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-lg border border-[var(--border)] px-4 text-sm">Cancel</button>
              <button disabled={saving} className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white disabled:opacity-60">
                {saving ? "Saving..." : editing ? "Update" : "Save"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </PageShell>
  );
}

export default Teachers;
