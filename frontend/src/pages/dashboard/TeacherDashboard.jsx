import { useEffect, useState } from "react";
import { BookOpen, CalendarDays, ClipboardCheck, FileBarChart } from "lucide-react";
import toast from "react-hot-toast";
import { getTeacherDashboard } from "../../api/teacherPanelApi";
import PageShell from "../../components/ui/PageShell";
import StatCard from "../../components/ui/StatCard";
import Loader from "../../components/ui/Loader";

const TeacherDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTeacherDashboard()
      .then((res) => setData(res.data))
      .catch((error) => toast.error(error.response?.data?.message || "Teacher dashboard not loaded"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const todayClasses = data?.todayClasses || [];
  const recentAttendance = data?.recentAttendance || [];

  return (
    <PageShell title="Teacher Dashboard" subtitle="Classes, attendance, assignments, and results at a glance.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My Classes" value={todayClasses.length} detail="Scheduled today" icon={BookOpen} />
        <StatCard label="Attendance" value={recentAttendance.length} detail="Recent records" icon={ClipboardCheck} />
        <StatCard label="Pending Tasks" value={data?.pendingAssignments || 0} detail="Open assignments" icon={FileBarChart} />
        <StatCard label="Upcoming Exams" value="View" detail="Open exams panel" icon={CalendarDays} />
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-lg font-semibold">My Classes Today</h2>
        {todayClasses.length ? (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {todayClasses.map((item) => (
              <div key={item._id} className="rounded-lg bg-[var(--field)] p-4 text-sm text-[var(--muted)]">
                <p className="font-semibold text-[var(--text)]">{item.class?.name || "Class"}</p>
                <p className="mt-1 capitalize">{item.day}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-[var(--muted)]">No classes scheduled for today.</p>
        )}
      </div>
    </PageShell>
  );
};

export default TeacherDashboard;
