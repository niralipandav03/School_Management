import { useEffect, useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import toast from "react-hot-toast";
import { getClasses, getTeacherClassStudents } from "../../api/teacherPanelApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const TeacherClasses = () => {
  const [classes, setClasses] = useState([]);
  const [selClass, setSelClass] = useState(null); // full class object, or null = not chosen yet
  const [selSec, setSelSec] = useState(""); // section name, or "" = all sections in this class
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);

  useEffect(() => {
    getClasses()
      .then((res) => setClasses(res.data || []))
      .catch(() => toast.error("Classes not loaded"))
      .finally(() => setLoadingClasses(false));
  }, []);

  const sections = selClass?.sections || [];

  useEffect(() => {
    if (!selClass) { setStudents([]); return; }
    setLoadingStudents(true);
    const params = { classId: selClass._id };
    if (selSec) params.section = selSec;
    getTeacherClassStudents(params)
      .then((res) => setStudents(res.data || []))
      .catch(() => toast.error("Students not loaded"))
      .finally(() => setLoadingStudents(false));
  }, [selClass, selSec]);

  const selectClass = (cls) => { setSelClass(cls); setSelSec(""); };

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return students;
    return students.filter((student) =>
      [student.user?.name, student.user?.email, student.rollNumber, student.section].some((value) =>
        String(value || "").toLowerCase().includes(term),
      ),
    );
  }, [students, search]);

  const sectionCounts = useMemo(() => {
    const map = {};
    students.forEach((s) => { const k = s.section || "—"; map[k] = (map[k] || 0) + 1; });
    return map;
  }, [students]);

  return (
    <PageShell title="My Classes" subtitle="Browse students by Standard and Section.">
      {/* ── Class 1-12 tabs ── */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-[var(--muted)]">Select Standard</p>
        {loadingClasses ? (
          <Loader />
        ) : (
          <div className="flex flex-wrap gap-2">
            {classes.map((cls) => (
              <button key={cls._id} type="button" onClick={() => selectClass(cls)}
                className={`px-3.5 py-2 rounded-lg text-sm font-bold transition-all ${
                  selClass?._id === cls._id
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                    : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:border-blue-600/30"
                }`}>
                {cls.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Section tabs (scoped to the selected class only) ── */}
      {selClass && sections.length > 0 && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-[var(--muted)]">Select Section</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setSelSec("")}
              className={`h-9 rounded-lg px-4 text-sm font-semibold ${!selSec ? "bg-emerald-600 text-white" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"}`}>
              All Sections
            </button>
            {sections.map((sec) => (
              <button key={sec._id} type="button" onClick={() => setSelSec(sec.name)}
                className={`h-9 rounded-lg px-4 text-sm font-semibold ${selSec === sec.name ? "bg-emerald-600 text-white" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"}`}>
                Section {sec.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {!selClass ? (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-12 text-center">
          <Users size={40} className="mx-auto mb-4 text-[var(--muted)]" />
          <p className="font-bold text-[var(--text)]">Select a Standard</p>
          <p className="mt-2 text-sm text-[var(--muted)]">Choose a class from the tabs above to view its students.</p>
        </div>
      ) : (
        <>
          {/* ── Stats ── */}
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="text-sm text-[var(--muted)]">{selClass.name}{selSec ? ` — Section ${selSec}` : ""}</p>
              <h2 className="mt-3 text-3xl font-bold">{students.length}</h2>
            </div>
            {!selSec && Object.entries(sectionCounts).map(([sec, count]) => (
              <div key={sec} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
                <p className="text-sm text-[var(--muted)]">Section {sec}</p>
                <h2 className="mt-3 text-3xl font-bold text-blue-500">{count}</h2>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            {/* Search */}
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3">
                <Search size={18} className="text-[var(--muted)]" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-11 w-48 bg-transparent text-sm outline-none"
                  placeholder="Search students"
                />
              </label>
              <span className="flex h-11 items-center text-sm text-[var(--muted)]">
                {filtered.length} of {students.length}
              </span>
            </div>

            {loadingStudents ? (
              <Loader />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="text-[var(--muted)]">
                    <tr className="border-b border-[var(--border)]">
                      <th className="py-3 font-medium">Student</th>
                      <th className="py-3 font-medium">Roll No</th>
                      <th className="py-3 font-medium">Email</th>
                      <th className="py-3 font-medium">Section</th>
                      <th className="py-3 font-medium">Gender</th>
                      <th className="py-3 font-medium">Phone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((student) => (
                      <tr key={student._id} className="border-b border-[var(--border)] last:border-0">
                        <td className="py-4 font-medium">{student.user?.name || "Student"}</td>
                        <td className="py-4 text-[var(--muted)]">{student.rollNumber}</td>
                        <td className="py-4 text-[var(--muted)]">{student.user?.email || "—"}</td>
                        <td className="py-4">
                          {student.section ? (
                            <span className="rounded-full bg-blue-600/15 px-2.5 py-0.5 text-xs font-semibold text-blue-500">
                              {student.section}
                            </span>
                          ) : (
                            <span className="text-[var(--muted)]">—</span>
                          )}
                        </td>
                        <td className="py-4 capitalize text-[var(--muted)]">{student.gender || "—"}</td>
                        <td className="py-4 text-[var(--muted)]">{student.phone || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!filtered.length && (
                  <p className="py-8 text-center text-sm text-[var(--muted)]">No students found.</p>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </PageShell>
  );
};

export default TeacherClasses;
