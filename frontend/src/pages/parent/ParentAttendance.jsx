import { useEffect, useState } from "react";
import { ClipboardCheck } from "lucide-react";
import toast from "react-hot-toast";
import { getChildAttendance, getMyChildren } from "../../api/parentApi";

const statusColor = {
  present: "bg-green-500/15 text-green-400",
  late: "bg-yellow-500/15 text-yellow-400",
  absent: "bg-red-500/15 text-red-400",
  holiday: "bg-blue-500/15 text-blue-400",
};

const ParentAttendance = () => {
  const [children, setChildren] = useState([]);
  const [selected, setSelected] = useState(null);
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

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
    getChildAttendance(selected, { month, year })
      .then((res) => {
        setRecords(res.data?.records || []);
        setStats(res.data?.stats || null);
      })
      .catch(() => toast.error("Failed to load attendance"))
      .finally(() => setLoading(false));
  }, [selected, month, year]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Child Attendance</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">View your child's attendance records</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        {children.length > 1 && (
          <select value={selected || ""} onChange={(e) => setSelected(e.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-amber-500">
            {children.map((c) => <option key={c._id} value={c._id}>{c.user?.name} ({c.rollNumber})</option>)}
          </select>
        )}
        <select value={month} onChange={(e) => setMonth(Number(e.target.value))}
          className="rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-amber-500">
          {Array.from({ length: 12 }, (_, i) => (
            <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString("default", { month: "long" })}</option>
          ))}
        </select>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))}
          className="rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-amber-500">
          {[2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Days", value: stats.total, cls: "bg-blue-500/10 text-blue-400" },
            { label: "Present", value: stats.present, cls: "bg-green-500/10 text-green-400" },
            { label: "Absent", value: stats.absent, cls: "bg-red-500/10 text-red-400" },
            { label: "Percentage", value: `${stats.percentage}%`, cls: "bg-amber-500/10 text-amber-400" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-center">
              <p className={`text-2xl font-bold ${s.cls}`}>{s.value}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Records table */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        <div className="p-5 pb-0">
          <h2 className="font-semibold text-[var(--text)]">Attendance Records</h2>
        </div>
        {loading ? (
          <p className="p-5 text-sm text-[var(--muted)]">Loading…</p>
        ) : records.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <ClipboardCheck size={36} className="text-[var(--muted)]" />
            <p className="text-sm text-[var(--muted)]">No records for selected period</p>
          </div>
        ) : (
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm">
              <thead className="border-y border-[var(--border)] bg-[var(--field)]">
                <tr>
                  {["Date", "Status", "Remarks"].map((h) => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold uppercase text-[var(--muted)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {records.map((r) => (
                  <tr key={r._id} className="hover:bg-[var(--field)]/50">
                    <td className="px-5 py-3 text-[var(--text)]">{new Date(r.date).toLocaleDateString()}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusColor[r.status] || "bg-gray-500/15 text-gray-400"}`}>{r.status}</span>
                    </td>
                    <td className="px-5 py-3 text-[var(--muted)]">{r.remarks || "—"}</td>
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

export default ParentAttendance;
