import { useEffect, useState } from "react";
import { BadgeCheck, Bell, BookOpen, CalendarDays, ClipboardCheck, Copy, IndianRupee } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { getStudentDashboard } from "../../api/studentApi";
import PageShell from "../../components/ui/PageShell";
import StatCard from "../../components/ui/StatCard";
import Loader from "../../components/ui/Loader";
import { useAuth } from "../../context/AuthContext";

const money = (v) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v || 0);

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStudentDashboard()
      .then((res) => setData(res.data?.data))
      .catch((err) => toast.error(err.response?.data?.message || "Dashboard not loaded"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const notifications = data?.notifications || [];
  const upcomingExams = data?.upcomingExams || [];
  const feeStatus = data?.feeStatus || {};

  return (
    <PageShell
      title="Student Dashboard"
      subtitle={`Welcome back, ${user?.name || "Student"}`}
    >
      {/* Unique Student ID Banner */}
      {user?.profile?.studentUniqueId && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-indigo-500/25 bg-indigo-500/8 px-5 py-4">
          <div className="flex items-center gap-3">
            <BadgeCheck size={22} className="text-indigo-400 shrink-0" />
            <div>
              <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Your Unique Student ID</p>
              <p className="text-xl font-black text-[var(--text)] tracking-widest mt-0.5">{user.profile.studentUniqueId}</p>
              <p className="text-xs text-[var(--muted)] mt-0.5">Share this ID with your parent so they can link and view your data</p>
            </div>
          </div>
          <button
            onClick={() => { navigator.clipboard.writeText(user.profile.studentUniqueId); toast.success("ID copied!"); }}
            className="flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-4 py-2.5 text-xs font-bold text-indigo-400 hover:bg-indigo-500/25 transition-colors shrink-0">
            <Copy size={13} /> Copy ID
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Attendance"
          value={`${data?.attendancePercentage ?? 0}%`}
          detail="Overall percentage"
          icon={ClipboardCheck}
        />
        <StatCard
          label="Upcoming Exams"
          value={upcomingExams.length}
          detail="Scheduled exams"
          icon={BookOpen}
        />
        <StatCard
          label="Fee Due"
          value={money(feeStatus.totalDue)}
          detail={`${feeStatus.pending ?? 0} pending`}
          icon={IndianRupee}
        />
        <StatCard
          label="Notifications"
          value={notifications.length}
          detail="Latest alerts"
          icon={Bell}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Upcoming Exams */}
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Upcoming Exams</h2>
            <CalendarDays size={20} className="text-indigo-400" />
          </div>
          {upcomingExams.length ? (
            <div className="space-y-3">
              {upcomingExams.map((exam) => (
                <div
                  key={exam._id}
                  className="flex items-center justify-between rounded-lg bg-[var(--field)] px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[var(--text)]">{exam.title}</p>
                    <p className="mt-0.5 text-[var(--muted)]">{exam.subject?.name || "—"}</p>
                  </div>
                  <span className="rounded-md bg-indigo-500/15 px-2 py-1 text-xs font-semibold text-indigo-400">
                    {new Date(exam.examDate).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--muted)]">No upcoming exams.</p>
          )}
        </div>

        {/* Notifications */}
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Latest Notifications</h2>
            <Bell size={20} className="text-indigo-400" />
          </div>
          {notifications.length ? (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className="rounded-lg border-l-4 border-indigo-500 bg-[var(--field)] px-4 py-3 text-sm"
                >
                  <p className="font-medium text-[var(--text)]">{n.title}</p>
                  <p className="mt-0.5 text-[var(--muted)]">{n.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--muted)]">No notifications.</p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <button
            onClick={() => navigate("/student/attendance")}
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-500 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
          >
            <ClipboardCheck size={18} />
            View Attendance
          </button>
          <button
            onClick={() => navigate("/student/results")}
            className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            <BookOpen size={18} />
            My Results
          </button>
          <button
            onClick={() => navigate("/student/fees")}
            className="flex items-center justify-center gap-2 rounded-lg bg-purple-600 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
          >
            <IndianRupee size={18} />
            Fee Status
          </button>
        </div>
      </div>
    </PageShell>
  );
};

export default StudentDashboard;
