import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck, Edit3, Eye, GraduationCap, LayoutGrid,
  List, Plus, Search, Trash2, Users, X,
} from "lucide-react";
import toast from "react-hot-toast";
import { addStudent, deleteStudent, getClasses, getStudents, updateStudent } from "../../api/studentApi";
import PageShell from "../../components/ui/PageShell";
import Modal from "../../components/ui/Modal";
import Loader from "../../components/ui/Loader";

/* ── constants ────────────────────────────────────────────────────── */
const inputCls = "h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--field)] px-3 text-sm text-[var(--text)] outline-none focus:border-blue-600 transition-colors";

const STATUS_CLS = {
  active:   "bg-emerald-500/12 text-emerald-400",
  inactive: "bg-red-500/12 text-red-400",
};

const GENDER_COLOR = { male: "bg-blue-500/15 text-blue-400", female: "bg-pink-500/15 text-pink-400", other: "bg-purple-500/15 text-purple-400" };

/* ── helpers ──────────────────────────────────────────────────────── */
const initialForm = {
  name: "", email: "", password: "student123",
  rollNumber: "", phone: "", gender: "",
  classId: "", section: "",
  fatherName: "", motherName: "", address: "", isActive: true,
};

const toForm = (s) => ({
  name:       s.user?.name    || "",
  email:      s.user?.email   || "",
  password:   "",
  rollNumber: s.rollNumber    || "",
  phone:      s.phone         || "",
  gender:     s.gender        || "",
  classId:    s.class?._id    || "",
  section:    s.section       || "",
  fatherName: s.fatherName    || "",
  motherName: s.motherName    || "",
  address:    s.address       || "",
  isActive:   s.user?.isActive !== false,
});

const validate = (form, isEdit) => {
  if (!form.name.trim())                           return "Student name is required";
  if (!/^\S+@\S+\.\S+$/.test(form.email))         return "Valid email is required";
  if (!isEdit && form.password.length < 6)         return "Password must be at least 6 characters";
  if (!form.rollNumber.trim())                     return "Roll number is required";
  if (form.phone && !/^\d{10}$/.test(form.phone)) return "Phone must be exactly 10 digits";
  return "";
};

/* ── Sub-components ───────────────────────────────────────────────── */
const Field = ({ label, children, span2 = false }) => (
  <label className={`block ${span2 ? "sm:col-span-2" : ""}`}>
    <span className="mb-1.5 block text-sm font-medium text-[var(--text)]">{label}</span>
    {children}
  </label>
);

const DetailItem = ({ label, value, span2 = false, capitalize = false }) => (
  <div className={span2 ? "sm:col-span-2" : ""}>
    <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--muted)]">{label}</p>
    <p className={`mt-0.5 text-sm text-[var(--text)] ${capitalize ? "capitalize" : ""}`}>{value || "—"}</p>
  </div>
);

const UniqueIdBadge = ({ id }) =>
  id ? (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-600/10 border border-blue-600/20 px-2 py-0.5">
      <BadgeCheck size={10} className="text-blue-500 shrink-0" />
      <span className="text-[10px] font-bold text-blue-500 font-mono tracking-wide">{id}</span>
    </div>
  ) : null;

/* ── Student Card (grid view) ─────────────────────────────────────── */
const StudentCard = ({ student, onView, onEdit, onDelete }) => {
  const isActive = student.user?.isActive !== false;
  return (
    <div className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col gap-3 hover:border-blue-600/30 hover:shadow-lg hover:shadow-blue-600/5 transition-all duration-200">
      {/* top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="h-11 w-11 rounded-2xl bg-blue-600/15 flex items-center justify-center shrink-0">
          <GraduationCap size={20} className="text-blue-500" />
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onView(student)}
            className="h-7 w-7 grid place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--field)] hover:text-[var(--text)] transition-colors">
            <Eye size={13} />
          </button>
          <button onClick={() => onEdit(student)}
            className="h-7 w-7 grid place-items-center rounded-lg text-blue-500 hover:bg-blue-600/10 transition-colors">
            <Edit3 size={13} />
          </button>
          <button onClick={() => onDelete(student)}
            className="h-7 w-7 grid place-items-center rounded-lg text-red-400 hover:bg-red-500/10 transition-colors">
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {/* name + email */}
      <div>
        <p className="font-bold text-[var(--text)] truncate">{student.user?.name || "—"}</p>
        <p className="text-xs text-[var(--muted)] truncate mt-0.5">{student.user?.email}</p>
      </div>

      {/* unique ID */}
      <UniqueIdBadge id={student.studentUniqueId} />

      {/* meta chips */}
      <div className="flex flex-wrap gap-1.5 mt-auto">
        <span className="rounded-lg bg-[var(--field)] border border-[var(--border)] px-2 py-0.5 text-[11px] text-[var(--muted)]">
          Roll: <strong className="text-[var(--text)]">{student.rollNumber}</strong>
        </span>
        {student.section && (
          <span className="rounded-lg bg-blue-600/10 border border-blue-600/15 px-2 py-0.5 text-[11px] font-bold text-blue-500">
            Sec {student.section}
          </span>
        )}
        {student.gender && (
          <span className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold capitalize ${GENDER_COLOR[student.gender] || "bg-gray-500/15 text-gray-400"}`}>
            {student.gender}
          </span>
        )}
        <span className={`ml-auto rounded-lg px-2 py-0.5 text-[11px] font-semibold ${isActive ? STATUS_CLS.active : STATUS_CLS.inactive}`}>
          {isActive ? "Active" : "Inactive"}
        </span>
      </div>

      {/* father / mother */}
      {(student.fatherName || student.motherName) && (
        <p className="text-[11px] text-[var(--muted)] border-t border-[var(--border)] pt-2.5 truncate">
          {student.fatherName && `Father: ${student.fatherName}`}
          {student.fatherName && student.motherName && " · "}
          {student.motherName && `Mother: ${student.motherName}`}
        </p>
      )}
    </div>
  );
};

/* ════════════════════════════════════════════════════════════════════
   MAIN
════════════════════════════════════════════════════════════════════ */
export default function Students() {
  const [students,  setStudents]  = useState([]);
  const [classes,   setClasses]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [open,      setOpen]      = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [viewing,   setViewing]   = useState(null);
  const [form,      setForm]      = useState(initialForm);
  const [viewMode,  setViewMode]  = useState("grid"); // "grid" | "table"
  const [search,    setSearch]    = useState("");
  const [activeClass,   setActiveClass]   = useState("all");
  const [activeSection, setActiveSection] = useState("all");

  /* load */
  const load = async () => {
    try {
      const [sRes, cRes] = await Promise.all([getStudents(), getClasses()]);
      setStudents(sRes.data?.data || []);
      setClasses(cRes.data?.data || []);
    } catch {
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  /* sections of the selected class */
  const currentClassSections = useMemo(() => {
    if (activeClass === "all") return [];
    const cls = classes.find((c) => c._id === activeClass);
    return cls?.sections || [];
  }, [classes, activeClass]);

  /* filtered students */
  const filtered = useMemo(() => {
    return students.filter((s) => {
      if (activeClass !== "all" && s.class?._id !== activeClass) return false;
      if (activeSection !== "all" && s.section !== activeSection) return false;
      const term = search.toLowerCase().trim();
      if (!term) return true;
      return [
        s.studentUniqueId, s.user?.name, s.user?.email,
        s.rollNumber, s.section, s.phone, s.fatherName, s.motherName,
      ].some((v) => String(v || "").toLowerCase().includes(term));
    });
  }, [students, activeClass, activeSection, search]);

  /* sections present in filtered students (for the "no class" case) */
  const availableSections = useMemo(() => {
    const secs = new Set(filtered.map((s) => s.section).filter(Boolean));
    return [...secs].sort();
  }, [filtered]);

  /* section tabs to show */
  const sectionTabs = currentClassSections.length
    ? currentClassSections.map((s) => s.name)
    : availableSections;

  const setF = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const formSections = useMemo(() => {
    const cls = classes.find((c) => c._id === form.classId);
    return cls?.sections || [];
  }, [classes, form.classId]);

  const openAdd  = () => { setEditing(null); setForm(initialForm); setOpen(true); };
  const openEdit = (s) => { setEditing(s); setForm(toForm(s)); setOpen(true); };
  const openView = (s) => setViewing(s);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate(form, Boolean(editing));
    if (err) return toast.error(err);
    setSaving(true);
    try {
      const payload = { ...form };
      if (editing && !payload.password) delete payload.password;
      editing ? await updateStudent(editing._id, payload) : await addStudent(payload);
      setOpen(false);
      toast.success(editing ? "Student updated" : "Student added");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s) => {
    if (!window.confirm(`Delete ${s.user?.name}?`)) return;
    try {
      await deleteStudent(s._id);
      toast.success("Student deleted");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  /* count by class */
  const classCounts = useMemo(() => {
    const map = {};
    students.forEach((s) => {
      const id = s.class?._id || "unassigned";
      map[id] = (map[id] || 0) + 1;
    });
    return map;
  }, [students]);

  /* section count (within active class filter) */
  const sectionCounts = useMemo(() => {
    const base = activeClass === "all" ? students : students.filter((s) => s.class?._id === activeClass);
    const map = {};
    base.forEach((s) => { const k = s.section || "—"; map[k] = (map[k] || 0) + 1; });
    return map;
  }, [students, activeClass]);

  if (loading) return <div className="p-8"><Loader /></div>;

  return (
    <PageShell
      title="Students"
      subtitle="Browse by Standard and Section — add, edit and manage all students."
      actions={
        <div className="flex items-center gap-2">
          {/* view toggle */}
          <div className="flex rounded-xl border border-[var(--border)] overflow-hidden">
            <button onClick={() => setViewMode("grid")}
              className={`h-9 w-9 grid place-items-center transition-colors ${viewMode === "grid" ? "bg-blue-700 text-white" : "bg-[var(--field)] text-[var(--muted)] hover:text-[var(--text)]"}`}>
              <LayoutGrid size={15} />
            </button>
            <button onClick={() => setViewMode("table")}
              className={`h-9 w-9 grid place-items-center transition-colors ${viewMode === "table" ? "bg-blue-700 text-white" : "bg-[var(--field)] text-[var(--muted)] hover:text-[var(--text)]"}`}>
              <List size={15} />
            </button>
          </div>
          <button onClick={openAdd}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-600 transition-colors">
            <Plus size={16} /> Add Student
          </button>
        </div>
      }
    >
      {/* ══ CLASS TABS (1–12 + All) ══ */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--muted)] mb-3">Standard</p>
        <div className="flex flex-wrap gap-2">
          <ClassTab
            label="All Classes"
            count={students.length}
            active={activeClass === "all"}
            onClick={() => { setActiveClass("all"); setActiveSection("all"); }}
          />
          {classes.map((cls) => (
            <ClassTab
              key={cls._id}
              label={cls.name}
              count={classCounts[cls._id] || 0}
              active={activeClass === cls._id}
              onClick={() => { setActiveClass(cls._id); setActiveSection("all"); }}
            />
          ))}
        </div>
      </div>

      {/* ══ SECTION TABS ══ */}
      {sectionTabs.length > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--muted)] mb-3">Section</p>
          <div className="flex flex-wrap gap-2">
            <SectionTab label="All Sections" count={activeClass === "all" ? students.length : (classCounts[activeClass] || 0)}
              active={activeSection === "all"} onClick={() => setActiveSection("all")} />
            {sectionTabs.map((sec) => (
              <SectionTab key={sec} label={`Section ${sec}`}
                count={sectionCounts[sec] || 0}
                active={activeSection === sec}
                onClick={() => setActiveSection(sec)} />
            ))}
          </div>
        </div>
      )}

      {/* ══ SEARCH + STATS ══ */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex flex-1 min-w-48 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 focus-within:border-blue-600 transition-colors">
          <Search size={15} className="text-[var(--muted)] shrink-0" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            placeholder="Search name, ID, roll, phone, parent…" />
          {search && <button onClick={() => setSearch("")}><X size={13} className="text-[var(--muted)]" /></button>}
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2">
          <Users size={14} className="text-blue-500" />
          <span className="text-sm font-semibold text-[var(--text)]">{filtered.length}</span>
          <span className="text-xs text-[var(--muted)]">students</span>
        </div>
      </div>

      {/* ══ GRID VIEW ══ */}
      {viewMode === "grid" && (
        filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((s) => (
              <StudentCard key={s._id} student={s} onView={openView} onEdit={openEdit} onDelete={handleDelete} />
            ))}
          </div>
        )
      )}

      {/* ══ TABLE VIEW ══ */}
      {viewMode === "table" && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--field)]">
                <tr>
                  {["Unique ID","Name","Standard","Section","Roll No","Phone","Parents","Status","Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map((s) => {
                  const isActive = s.user?.isActive !== false;
                  return (
                    <tr key={s._id} className="hover:bg-[var(--field)]/50 transition-colors">
                      <td className="px-4 py-3"><UniqueIdBadge id={s.studentUniqueId} /></td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[var(--text)]">{s.user?.name || "—"}</p>
                        <p className="text-[11px] text-[var(--muted)]">{s.user?.email}</p>
                      </td>
                      <td className="px-4 py-3 text-[var(--muted)] text-xs">{s.class?.name || "—"}</td>
                      <td className="px-4 py-3">
                        {s.section ? <span className="rounded-lg bg-blue-600/10 border border-blue-600/15 px-2.5 py-1 text-xs font-bold text-blue-500">Sec {s.section}</span> : "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[var(--muted)]">{s.rollNumber}</td>
                      <td className="px-4 py-3 text-xs text-[var(--muted)]">{s.phone || "—"}</td>
                      <td className="px-4 py-3 text-[11px] text-[var(--muted)]">
                        {s.fatherName || "—"}<br />{s.motherName || ""}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${isActive ? STATUS_CLS.active : STATUS_CLS.inactive}`}>
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => openView(s)} className="h-8 w-8 grid place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--field)] hover:text-[var(--text)] transition-colors"><Eye size={14} /></button>
                          <button onClick={() => openEdit(s)} className="h-8 w-8 grid place-items-center rounded-lg text-blue-500 hover:bg-blue-600/10 transition-colors"><Edit3 size={14} /></button>
                          <button onClick={() => handleDelete(s)} className="h-8 w-8 grid place-items-center rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!filtered.length && <EmptyState />}
          </div>
        </div>
      )}

      {/* ══ VIEW DETAILS MODAL ══ */}
      {viewing && (
        <Modal title="Student Details" onClose={() => setViewing(null)}>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-blue-600/15 flex items-center justify-center shrink-0">
                <GraduationCap size={26} className="text-blue-500" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold text-[var(--text)] truncate">{viewing.user?.name || "—"}</p>
                <p className="text-sm text-[var(--muted)] truncate">{viewing.user?.email}</p>
              </div>
              <span className={`ml-auto rounded-lg px-2.5 py-1 text-[11px] font-semibold shrink-0 ${
                viewing.user?.isActive !== false ? STATUS_CLS.active : STATUS_CLS.inactive
              }`}>
                {viewing.user?.isActive !== false ? "Active" : "Inactive"}
              </span>
            </div>

            <UniqueIdBadge id={viewing.studentUniqueId} />

            <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[var(--border)] bg-[var(--field)] p-4">
              <DetailItem label="Roll Number" value={viewing.rollNumber} />
              <DetailItem label="Standard / Class" value={viewing.class?.name} />
              <DetailItem label="Section" value={viewing.section ? `Section ${viewing.section}` : ""} />
              <DetailItem label="Gender" value={viewing.gender} capitalize />
              <DetailItem label="Phone" value={viewing.phone} />
              <DetailItem label="Course" value={viewing.course?.name} />
              <DetailItem label="Father's Name" value={viewing.fatherName} />
              <DetailItem label="Mother's Name" value={viewing.motherName} />
              <DetailItem label="Address" value={viewing.address} span2 />
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-[var(--border)]">
              <button type="button" onClick={() => setViewing(null)}
                className="h-10 rounded-xl border border-[var(--border)] px-5 text-sm text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--field)] transition-colors">
                Close
              </button>
              <button type="button" onClick={() => { setViewing(null); openEdit(viewing); }}
                className="h-10 rounded-xl bg-blue-700 px-6 text-sm font-bold text-white hover:bg-blue-600 transition-colors">
                Edit Student
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ══ MODAL ══ */}
      {open && (
        <Modal title={editing ? "Edit Student" : "Add New Student"} onClose={() => setOpen(false)}>
          {editing?.studentUniqueId && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-blue-600/20 bg-blue-600/8 px-4 py-2.5">
              <BadgeCheck size={14} className="text-blue-500" />
              <span className="text-xs text-[var(--muted)]">Unique ID:</span>
              <span className="text-sm font-bold text-blue-500 font-mono tracking-wider">{editing.studentUniqueId}</span>
              <span className="text-[11px] text-[var(--muted)] ml-auto italic">auto-generated</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name *">
              <input type="text" value={form.name} onChange={(e) => setF("name", e.target.value)} required className={inputCls} placeholder="Student full name" />
            </Field>
            <Field label="Email Address *">
              <input type="email" value={form.email} onChange={(e) => setF("email", e.target.value)} required className={inputCls} placeholder="student@school.com" />
            </Field>
            <Field label={editing ? "Password (leave blank to keep)" : "Password *"}>
              <input type="password" value={form.password} onChange={(e) => setF("password", e.target.value)} required={!editing} className={inputCls} placeholder="Min 6 characters" />
            </Field>
            <Field label="Roll Number *">
              <input type="text" value={form.rollNumber} onChange={(e) => setF("rollNumber", e.target.value)} required className={inputCls} placeholder="e.g. STU001" />
            </Field>

            {/* Standard / Class */}
            <Field label="Standard / Class">
              <select value={form.classId} onChange={(e) => { setF("classId", e.target.value); setF("section", ""); }} className={inputCls}>
                <option value="">-- Select Standard --</option>
                {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </Field>

            {/* Section */}
            <Field label="Section">
              {formSections.length > 0 ? (
                <select value={form.section} onChange={(e) => setF("section", e.target.value)} className={inputCls}>
                  <option value="">-- Select Section --</option>
                  {formSections.map((s) => <option key={s._id} value={s.name}>Section {s.name}</option>)}
                </select>
              ) : (
                <input type="text" value={form.section} onChange={(e) => setF("section", e.target.value)} className={inputCls} placeholder="e.g. A" />
              )}
            </Field>

            <Field label="Phone (10 digits)">
              <input type="tel" value={form.phone} onChange={(e) => setF("phone", e.target.value.replace(/\D/g,"").slice(0,10))} className={inputCls} placeholder="9876543210" />
            </Field>
            <Field label="Gender">
              <select value={form.gender} onChange={(e) => setF("gender", e.target.value)} className={inputCls}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </Field>
            <Field label="Father's Name">
              <input type="text" value={form.fatherName} onChange={(e) => setF("fatherName", e.target.value)} className={inputCls} placeholder="Father's full name" />
            </Field>
            <Field label="Mother's Name">
              <input type="text" value={form.motherName} onChange={(e) => setF("motherName", e.target.value)} className={inputCls} placeholder="Mother's full name" />
            </Field>
            <Field label="Status">
              <select value={String(form.isActive)} onChange={(e) => setF("isActive", e.target.value === "true")} className={inputCls}>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </Field>
            <Field label="Address" span2>
              <textarea value={form.address} onChange={(e) => setF("address", e.target.value)} rows={2}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--field)] p-3 text-sm text-[var(--text)] outline-none focus:border-blue-600 resize-none transition-colors"
                placeholder="Home address" />
            </Field>

            <div className="flex justify-end gap-3 sm:col-span-2 pt-2 border-t border-[var(--border)]">
              <button type="button" onClick={() => setOpen(false)}
                className="h-10 rounded-xl border border-[var(--border)] px-5 text-sm text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--field)] transition-colors">
                Cancel
              </button>
              <button disabled={saving}
                className="h-10 rounded-xl bg-blue-700 px-6 text-sm font-bold text-white hover:bg-blue-600 disabled:opacity-60 transition-colors">
                {saving ? "Saving…" : editing ? "Update Student" : "Add Student"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </PageShell>
  );
}

/* ── Tab components ───────────────────────────────────────────────── */
const ClassTab = ({ label, count, active, onClick }) => (
  <button onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
      active
        ? "bg-blue-700 text-white shadow-lg shadow-blue-600/25 scale-[1.03]"
        : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:border-blue-600/30"
    }`}>
    {label}
    <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${active ? "bg-white/20 text-white" : "bg-[var(--field)] text-[var(--muted)]"}`}>{count}</span>
  </button>
);

const SectionTab = ({ label, count, active, onClick }) => (
  <button onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
      active
        ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/25"
        : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:border-emerald-500/30"
    }`}>
    {label}
    <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${active ? "bg-white/20 text-white" : "bg-[var(--field)] text-[var(--muted)]"}`}>{count}</span>
  </button>
);

const EmptyState = () => (
  <div className="flex flex-col items-center gap-3 py-16 text-center">
    <Users size={44} className="text-[var(--muted)]" />
    <p className="font-bold text-[var(--text)]">No Students Found</p>
    <p className="text-sm text-[var(--muted)]">Try selecting a different class or section, or clear your search.</p>
  </div>
);
