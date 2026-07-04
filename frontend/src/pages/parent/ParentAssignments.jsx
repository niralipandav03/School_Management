import { useEffect, useState } from "react";
import { BookOpen, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import { getChildAssignments, getMyChildren } from "../../api/parentApi";

const ParentAssignments = () => {
  const [children, setChildren] = useState([]);
  const [selected, setSelected] = useState(null);
  const [assignments, setAssignments] = useState([]);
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
    getChildAssignments(selected)
      .then((res) => setAssignments(res.data || []))
      .catch(() => toast.error("Failed to load assignments"))
      .finally(() => setLoading(false));
  }, [selected]);

  const now = new Date();
  const overdue = assignments.filter((a) => new Date(a.dueDate) < now);
  const active = assignments.filter((a) => new Date(a.dueDate) >= now);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Child Assignments</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">View assignments given to your child</p>
      </div>

      {children.length > 1 && (
        <select value={selected || ""} onChange={(e) => setSelected(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-amber-500">
          {children.map((c) => <option key={c._id} value={c._id}>{c.user?.name} ({c.rollNumber})</option>)}
        </select>
      )}

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : assignments.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <BookOpen size={36} className="text-[var(--muted)]" />
          <p className="text-sm text-[var(--muted)]">No assignments found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {active.length > 0 && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
              <div className="border-b border-[var(--border)] bg-green-500/5 px-5 py-3">
                <h3 className="font-semibold text-green-400">Active Assignments ({active.length})</h3>
              </div>
              <div className="divide-y divide-[var(--border)]">
                {active.map((a) => (
                  <div key={a._id} className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[var(--text)]">{a.title}</p>
                        <p className="mt-1 text-sm text-[var(--muted)]">{a.description}</p>
                        <p className="mt-2 text-xs text-[var(--muted)]">By: {a.teacher?.user?.name || "Teacher"} · Subject: {a.subject || "—"}</p>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-400">
                        <Calendar size={12} />
                        Due {new Date(a.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {overdue.length > 0 && (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
              <div className="border-b border-[var(--border)] bg-red-500/5 px-5 py-3">
                <h3 className="font-semibold text-red-400">Overdue Assignments ({overdue.length})</h3>
              </div>
              <div className="divide-y divide-[var(--border)]">
                {overdue.map((a) => (
                  <div key={a._id} className="p-5 opacity-75">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[var(--text)]">{a.title}</p>
                        <p className="mt-1 text-sm text-[var(--muted)]">{a.description}</p>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1 text-xs text-red-400">
                        <Calendar size={12} />
                        {new Date(a.dueDate).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ParentAssignments;
