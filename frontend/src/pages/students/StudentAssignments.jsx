import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import toast from "react-hot-toast";
import { getMyAssignments } from "../../api/studentApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const fmt = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "—";

const isOverdue = (dueDate) => dueDate && new Date(dueDate) < new Date();

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyAssignments()
      .then((res) => setAssignments(res.data?.data || []))
      .catch((err) => toast.error(err.response?.data?.message || "Assignments not loaded"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const pending = assignments.filter((a) => !isOverdue(a.dueDate));
  const overdue = assignments.filter((a) => isOverdue(a.dueDate));

  return (
    <PageShell title="Assignments" subtitle="Assignments given by your teacher.">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total", assignments.length, ""],
          ["Pending", pending.length, "text-indigo-400"],
          ["Overdue", overdue.length, "text-red-400"],
        ].map(([label, count, cls]) => (
          <div key={label} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-sm text-[var(--muted)]">{label}</p>
            <h2 className={`mt-2 text-2xl font-bold ${cls}`}>{count}</h2>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        {assignments.length ? (
          <div className="space-y-3">
            {assignments.map((item) => {
              const overdue = isOverdue(item.dueDate);
              return (
                <div
                  key={item._id}
                  className={`rounded-lg border-l-4 px-4 py-4 ${
                    overdue
                      ? "border-red-500 bg-red-500/5"
                      : "border-indigo-500 bg-indigo-500/5"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="font-semibold text-[var(--text)]">{item.title}</p>
                      {item.description && (
                        <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
                        {item.section && (
                          <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-indigo-400 font-medium">
                            Section {item.section}
                          </span>
                        )}
                        {item.teacher?.user?.name && (
                          <span>By: {item.teacher.user.name}</span>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-xs text-[var(--muted)]">Due</p>
                      <p className={`text-sm font-semibold ${overdue ? "text-red-400" : "text-[var(--text)]"}`}>
                        {fmt(item.dueDate)}
                      </p>
                      {overdue && (
                        <span className="mt-1 inline-block rounded-full bg-red-500/15 px-2 py-0.5 text-xs font-semibold text-red-400">
                          Overdue
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <BookOpen size={40} className="text-[var(--muted)]" />
            <p className="text-sm text-[var(--muted)]">No assignments yet.</p>
          </div>
        )}
      </div>
    </PageShell>
  );
};

export default StudentAssignments;
