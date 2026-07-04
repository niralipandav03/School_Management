import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, BookOpen, CalendarCheck, ChevronRight, ClipboardCheck, Heart, ReceiptText, TrendingUp, Users } from "lucide-react";
import toast from "react-hot-toast";
import { getChildDashboard, getMyChildren } from "../../api/parentApi";

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
    <div className={`mb-3 inline-flex rounded-xl p-2.5 ${color}`}>
      <Icon size={20} />
    </div>
    <p className="text-2xl font-bold text-[var(--text)]">{value ?? "—"}</p>
    <p className="mt-0.5 text-sm font-medium text-[var(--text)]">{label}</p>
    {sub && <p className="mt-1 text-xs text-[var(--muted)]">{sub}</p>}
  </div>
);

const ParentDashboard = () => {
  const [children, setChildren] = useState([]);
  const [selected, setSelected] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyChildren()
      .then((res) => {
        const kids = res.data || [];
        setChildren(kids);
        if (kids.length > 0) setSelected(kids[0]._id);
      })
      .catch(() => toast.error("Failed to load children"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selected) return;
    setDashboard(null);
    getChildDashboard(selected)
      .then((res) => setDashboard(res.data))
      .catch(() => toast.error("Failed to load dashboard data"));
  }, [selected]);

  if (loading) return <div className="flex h-64 items-center justify-center text-[var(--muted)]">Loading…</div>;

  if (children.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
        <div className="rounded-2xl bg-amber-500/10 p-5">
          <Users size={40} className="text-amber-400" />
        </div>
        <h2 className="text-xl font-bold text-[var(--text)]">No children linked yet</h2>
        <p className="max-w-sm text-sm text-[var(--muted)]">Go to <strong>My Children</strong> page to link your child using their roll number.</p>
        <Link to="/parent/children" className="rounded-xl bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-amber-500">
          Link a Child
        </Link>
      </div>
    );
  }

  const d = dashboard;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text)]">Parent Dashboard</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Overview of your child's school activities</p>
        </div>
        {children.length > 1 && (
          <select
            value={selected || ""}
            onChange={(e) => setSelected(e.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-2 text-sm text-[var(--text)] outline-none focus:border-amber-500"
          >
            {children.map((c) => (
              <option key={c._id} value={c._id}>{c.user?.name} ({c.rollNumber})</option>
            ))}
          </select>
        )}
      </div>

      {!d ? (
        <div className="flex h-40 items-center justify-center text-[var(--muted)]">Loading child data…</div>
      ) : (
        <>
          {/* Child info strip */}
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-amber-500/15">
              <Heart size={28} className="text-amber-400" />
            </div>
            <div>
              <p className="text-lg font-bold text-[var(--text)]">{d.student?.user?.name}</p>
              <p className="text-sm text-[var(--muted)]">
                {d.student?.rollNumber} · {d.student?.class?.name || "No class"} · Section {d.student?.section || "—"}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={ClipboardCheck} label="Attendance" value={`${d.attendancePercentage}%`} sub={`${d.attendanceStats?.present} present / ${d.attendanceStats?.absent} absent`} color="bg-green-500/10 text-green-400" />
            <StatCard icon={ReceiptText} label="Pending Fees" value={d.feeStatus?.pending} sub={d.feeStatus?.totalDue > 0 ? `₹${d.feeStatus.totalDue.toLocaleString()} due` : "All clear"} color="bg-red-500/10 text-red-400" />
            <StatCard icon={TrendingUp} label="Avg. Score" value={d.academics?.averagePercentage != null ? `${d.academics.averagePercentage}%` : "—"} sub={`${d.academics?.examsTaken} exams taken`} color="bg-blue-500/10 text-blue-400" />
            <StatCard icon={BookOpen} label="Upcoming Exams" value={d.upcomingExams?.length} sub="in the next days" color="bg-amber-500/10 text-amber-400" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Upcoming exams */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-[var(--text)]">Upcoming Exams</h3>
                <Link to="/parent/exams" className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300">View all <ChevronRight size={14} /></Link>
              </div>
              {d.upcomingExams?.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No upcoming exams</p>
              ) : (
                <ul className="space-y-3">
                  {d.upcomingExams.slice(0, 4).map((ex) => (
                    <li key={ex._id} className="flex items-center justify-between rounded-xl bg-[var(--field)] px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-[var(--text)]">{ex.name}</p>
                        <p className="text-xs text-[var(--muted)]">{ex.type}</p>
                      </div>
                      <span className="text-xs text-[var(--muted)]">{new Date(ex.examDate).toLocaleDateString()}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Notifications */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-[var(--text)]">Recent Notifications</h3>
                <Link to="/parent/notifications" className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300">View all <ChevronRight size={14} /></Link>
              </div>
              {d.recentNotifications?.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No notifications</p>
              ) : (
                <ul className="space-y-3">
                  {d.recentNotifications.slice(0, 4).map((n) => (
                    <li key={n._id} className="flex gap-3 rounded-xl bg-[var(--field)] px-4 py-3">
                      <AlertCircle size={16} className="mt-0.5 shrink-0 text-amber-400" />
                      <div>
                        <p className="text-sm font-medium text-[var(--text)]">{n.title}</p>
                        <p className="text-xs text-[var(--muted)] line-clamp-1">{n.message}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ParentDashboard;
