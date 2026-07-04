import { useEffect, useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { addTeacher, deleteTeacher, getTeachers, updateTeacher } from "../../api/teacherApi";
import PageShell from "../../components/ui/PageShell";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";

const initialForm = {
  name: "",
  email: "",
  password: "teacher@123",
  employeeId: "",
  phone: "",
  qualification: "",
  department: "",
  address: "",
  isActive: true,
};

const toTeacherForm = (teacher) => ({
  name: teacher.user?.name || "",
  email: teacher.user?.email || "",
  password: "",
  employeeId: teacher.employeeId || "",
  phone: teacher.phone || "",
  qualification: teacher.qualification || "",
  department: teacher.department || "",
  address: teacher.address || "",
  isActive: teacher.user?.isActive !== false,
});

const validateTeacher = (form, isEdit) => {
  if (!form.name.trim()) return "Teacher name is required";
  if (!/^\S+@\S+\.\S+$/.test(form.email)) return "Valid email is required";
  if (!isEdit && form.password.length < 6) return "Password must be at least 6 characters";
  if (!form.employeeId.trim()) return "Employee ID is required";
  if (!form.phone.trim()) return "Phone number is required";
  if (!/^\d{10}$/.test(form.phone)) return "Phone number must be exactly 10 digits";
  return "";
};

function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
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

  useEffect(() => { loadTeachers(); }, []);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return teachers;
    return teachers.filter((t) =>
      [t.user?.name, t.user?.email, t.employeeId, t.department, t.qualification, t.phone].some(
        (v) => String(v || "").toLowerCase().includes(term)
      )
    );
  }, [teachers, search]);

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
      subtitle="Manage teacher records — phone number is required (10 digits)."
      actions={
        <button type="button" onClick={openAdd} className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white hover:bg-indigo-400">
          <Plus size={18} /> Add
        </button>
      }
    >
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
                      <p className="font-medium">{teacher.user?.name || "No name"}</p>
                      <p className="text-xs text-[var(--muted)]">{teacher.user?.email}</p>
                    </td>
                    <td className="py-4 text-[var(--muted)]">{teacher.employeeId}</td>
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
                        <button type="button" onClick={() => openEdit(teacher)} className="grid h-9 w-9 place-items-center rounded-lg text-indigo-400 hover:bg-indigo-500/10" title="Edit">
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
            {[
              ["name", "Full Name", "text", true],
              ["email", "Email", "email", true],
              ["employeeId", "Employee ID", "text", true],
              ["phone", "Phone (10 digits) *", "tel", true],
              ["qualification", "Qualification", "text", false],
              ["department", "Department", "text", false],
            ].map(([field, label, type, required]) => (
              <label key={field} className="block">
                <span className="mb-2 block text-sm font-medium">{label}</span>
                <input type={type} value={form[field]} onChange={(e) => updateForm(field, e.target.value)}
                  className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                  required={required} maxLength={field === "phone" ? 10 : undefined} />
              </label>
            ))}
            {!editing && (
              <label className="block">
                <span className="mb-2 block text-sm font-medium">Initial Password</span>
                <input type="password" value={form.password} onChange={(e) => updateForm("password", e.target.value)}
                  className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                  required />
              </label>
            )}
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Status</span>
              <select value={String(form.isActive)} onChange={(e) => updateForm("isActive", e.target.value === "true")}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-2 block text-sm font-medium">Address</span>
              <textarea value={form.address} onChange={(e) => updateForm("address", e.target.value)}
                className="min-h-20 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] p-3 text-sm outline-none" />
            </label>
            <div className="flex justify-end gap-3 sm:col-span-2">
              <button type="button" onClick={() => setOpen(false)} className="h-10 rounded-lg border border-[var(--border)] px-4 text-sm">Cancel</button>
              <button disabled={saving} className="h-10 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white disabled:opacity-60">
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
