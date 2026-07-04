import { useEffect, useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import toast from "react-hot-toast";
import { getTeacherClassStudents } from "../../api/teacherPanelApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const TeacherClasses = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTeacherClassStudents()
      .then((res) => setStudents(res.data || []))
      .catch((error) => toast.error(error.response?.data?.message || "Class students not loaded"))
      .finally(() => setLoading(false));
  }, []);

  const uniqueSections = useMemo(
    () => [...new Set(students.map((s) => s.section).filter(Boolean))].sort(),
    [students],
  );

  const filtered = useMemo(() => {
    return students.filter((student) => {
      const matchSection = sectionFilter ? (student.section || "") === sectionFilter : true;
      const term = search.toLowerCase().trim();
      const matchSearch = term
        ? [student.user?.name, student.user?.email, student.rollNumber, student.section].some((value) =>
            String(value || "").toLowerCase().includes(term),
          )
        : true;
      return matchSection && matchSearch;
    });
  }, [students, search, sectionFilter]);

  return (
    <PageShell title="My Classes" subtitle="View and filter students by section.">
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Total Students</p>
          <h2 className="mt-3 text-3xl font-bold">{students.length}</h2>
        </div>
        {uniqueSections.map((sec) => (
          <div key={sec} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--muted)]">Section {sec}</p>
            <h2 className="mt-3 text-3xl font-bold text-indigo-400">
              {students.filter((s) => s.section === sec).length}
            </h2>
          </div>
        ))}
        {uniqueSections.length === 0 && (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 md:col-span-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-500/15 text-indigo-400">
                <Users size={20} />
              </span>
              <p className="text-sm text-[var(--muted)]">
                Students are added by admin. Use Attendance and Assignments panels for class actions.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        {/* Filters */}
        <div className="mb-5 flex flex-wrap gap-3">
          {/* Section buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSectionFilter("")}
              className={`h-9 rounded-lg px-4 text-sm font-semibold ${!sectionFilter ? "bg-indigo-500 text-white" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"}`}
            >
              All
            </button>
            {uniqueSections.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSectionFilter(sec)}
                className={`h-9 rounded-lg px-4 text-sm font-semibold ${sectionFilter === sec ? "bg-indigo-500 text-white" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"}`}
              >
                Section {sec}
              </button>
            ))}
          </div>

          {/* Search */}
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

        {loading ? (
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
                        <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-400">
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
    </PageShell>
  );
};

export default TeacherClasses;
