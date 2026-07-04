import { useEffect, useState } from "react";
import { BarChart3, CalendarDays, ClipboardCheck, GraduationCap, IndianRupee, Users } from "lucide-react";
import toast from "react-hot-toast";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getDashboardStats } from "../../api/dashboardApi";
import PageShell from "../../components/ui/PageShell";
import StatCard from "../../components/ui/StatCard";
import Loader from "../../components/ui/Loader";

const money = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then((res) => setStats(res.data))
      .catch((error) => toast.error(error.response?.data?.message || "Dashboard data not loaded"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const attendanceRate = stats?.attendanceStatistics?.rate || 0;
  const systemData = [
    { name: "Students", value: stats?.totalStudents || 0 },
    { name: "Teachers", value: stats?.totalTeachers || 0 },
    { name: "Courses", value: stats?.totalCourses || 0 },
    { name: "Pending Fees", value: stats?.pendingFees || 0 },
  ];
  const attendanceData = [
    { name: "Present", value: stats?.attendanceStatistics?.presentToday || 0, color: "#22c55e" },
    {
      name: "Absent",
      value: Math.max((stats?.attendanceStatistics?.markedToday || 0) - (stats?.attendanceStatistics?.presentToday || 0), 0),
      color: "#ef4444",
    },
  ];

  return (
    <PageShell title="Admin Dashboard" subtitle="Live data from students, teachers, attendance, fees, and reports.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Students" value={stats?.totalStudents || 0} detail="Active student profiles" icon={GraduationCap} />
        <StatCard label="Teachers" value={stats?.totalTeachers || 0} detail="Registered teachers" icon={Users} />
        <StatCard label="Revenue" value={money(stats?.totalFeesCollected)} detail="Fees collected" icon={IndianRupee} />
        <StatCard label="Attendance" value={`${attendanceRate}%`} detail="Marked today" icon={ClipboardCheck} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">System Graph</h2>
            <BarChart3 size={20} className="text-indigo-400" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={systemData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip cursor={{ fill: "rgba(99,102,241,0.08)" }} />
                <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Attendance Chart</h2>
            <CalendarDays size={20} className="text-indigo-400" />
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={attendanceData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={82} paddingAngle={4}>
                  {attendanceData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mb-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg bg-[var(--field)] p-3">
              <p className="text-[var(--muted)]">Collected</p>
              <p className="mt-1 font-semibold">{money(stats?.totalFeesCollected)}</p>
            </div>
            <div className="rounded-lg bg-[var(--field)] p-3">
              <p className="text-[var(--muted)]">Pending</p>
              <p className="mt-1 font-semibold">{money(stats?.totalPendingAmount)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Courses</p>
          <h2 className="mt-3 text-3xl font-bold">{stats?.totalCourses || 0}</h2>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Pending Fee Records</p>
          <h2 className="mt-3 text-3xl font-bold">{stats?.pendingFees || 0}</h2>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Marked Today</p>
          <h2 className="mt-3 text-3xl font-bold">{stats?.attendanceStatistics?.markedToday || 0}</h2>
        </div>
      </div>
    </PageShell>
  );
};

export default Dashboard;
