import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import toast from "react-hot-toast";
import { getChildExams, getMyChildren } from "../../api/parentApi";

const ParentExams = () => {
  const [children, setChildren] = useState([]);
  const [selected, setSelected] = useState(null);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyChildren()
      .then((res) => {
        const kids = res.data || [];
        setChildren(kids);
        if (kids.length > 0) setSelected(kids[0]._id);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    getChildExams(selected)
      .then((res) => setExams(res.data || []))
      .catch(() => toast.error("Failed to load exams"))
      .finally(() => setLoading(false));
  }, [selected]);

  const upcoming = exams.filter((e) => new Date(e.examDate) >= new Date());
  const past = exams.filter((e) => new Date(e.examDate) < new Date());

  const ExamTable = ({ items, title }) => (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      <div className="border-b border-[var(--border)] bg-[var(--field)] px-5 py-3">
        <h3 className="font-semibold text-[var(--text)]">{title} ({items.length})</h3>
      </div>
      {items.length === 0 ? (
        <p className="p-5 text-sm text-[var(--muted)]">No exams</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--field)]/50">
              <tr>
                {["Exam Name", "Subject", "Course", "Date", "Max Marks", "Duration"].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase text-[var(--muted)]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {items.map((ex) => (
                <tr key={ex._id} className="hover:bg-[var(--field)]/50">
                  <td className="px-5 py-3 font-medium text-[var(--text)]">{ex.name}</td>
                  <td className="px-5 py-3 text-[var(--muted)]">{ex.subject?.name || "—"}</td>
                  <td className="px-5 py-3 text-[var(--muted)]">{ex.course?.name || "—"}</td>
                  <td className="px-5 py-3 text-[var(--text)]">{ex.examDate ? new Date(ex.examDate).toLocaleDateString() : "—"}</td>
                  <td className="px-5 py-3 text-[var(--text)]">{ex.maxMarks || "—"}</td>
                  <td className="px-5 py-3 text-[var(--muted)]">{ex.duration ? `${ex.duration} min` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Child Exams</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">View upcoming and past exams for your child</p>
      </div>

      {children.length > 1 && (
        <select value={selected || ""} onChange={(e) => setSelected(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-amber-500">
          {children.map((c) => <option key={c._id} value={c._id}>{c.user?.name} ({c.rollNumber})</option>)}
        </select>
      )}

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : exams.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <BookOpen size={36} className="text-[var(--muted)]" />
          <p className="text-sm text-[var(--muted)]">No exams found</p>
        </div>
      ) : (
        <>
          <ExamTable items={upcoming} title="Upcoming Exams" />
          <ExamTable items={past} title="Past Exams" />
        </>
      )}
    </div>
  );
};

export default ParentExams;
