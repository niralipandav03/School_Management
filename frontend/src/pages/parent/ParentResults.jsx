import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import toast from "react-hot-toast";
import { getChildResults, getMyChildren } from "../../api/parentApi";

const ParentResults = () => {
  const [children, setChildren] = useState([]);
  const [selected, setSelected] = useState(null);
  const [results, setResults] = useState([]);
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
    getChildResults(selected)
      .then((res) => setResults(res.data || []))
      .catch(() => toast.error("Failed to load results"))
      .finally(() => setLoading(false));
  }, [selected]);

  const avg = results.length > 0
    ? Math.round(results.reduce((s, r) => s + (r.percentage || 0), 0) / results.length)
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Child Results</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">View your child's exam results and performance</p>
      </div>

      {children.length > 1 && (
        <select value={selected || ""} onChange={(e) => setSelected(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-amber-500">
          {children.map((c) => <option key={c._id} value={c._id}>{c.user?.name} ({c.rollNumber})</option>)}
        </select>
      )}

      {avg !== null && (
        <div className="flex items-center gap-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-amber-500/15">
            <TrendingUp size={24} className="text-amber-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-[var(--text)]">{avg}%</p>
            <p className="text-sm text-[var(--muted)]">Overall average across {results.length} exam{results.length !== 1 ? "s" : ""}</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        {loading ? (
          <p className="p-5 text-sm text-[var(--muted)]">Loading…</p>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <TrendingUp size={36} className="text-[var(--muted)]" />
            <p className="text-sm text-[var(--muted)]">No results available yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--field)]">
                <tr>
                  {["Exam", "Subject", "Marks", "Max", "Percentage", "Grade"].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase text-[var(--muted)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {results.map((r) => (
                  <tr key={r._id} className="hover:bg-[var(--field)]/50">
                    <td className="px-5 py-3 font-medium text-[var(--text)]">{r.exam?.name || "—"}</td>
                    <td className="px-5 py-3 text-[var(--muted)]">{r.exam?.subject?.name || "—"}</td>
                    <td className="px-5 py-3 text-[var(--text)]">{r.marksObtained}</td>
                    <td className="px-5 py-3 text-[var(--muted)]">{r.exam?.maxMarks || r.totalMarks}</td>
                    <td className="px-5 py-3">
                      <span className={`font-semibold ${r.percentage >= 75 ? "text-green-400" : r.percentage >= 50 ? "text-yellow-400" : "text-red-400"}`}>
                        {r.percentage}%
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[var(--text)]">{r.grade || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentResults;
