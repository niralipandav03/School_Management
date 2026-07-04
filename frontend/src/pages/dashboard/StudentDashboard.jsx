import { Bell, CalendarDays, ClipboardCheck, ReceiptText } from "lucide-react";
import PageShell from "../../components/ui/PageShell";
import StatCard from "../../components/ui/StatCard";

const StudentDashboard = () => {
  return (
    <PageShell title="Student Dashboard" subtitle="Attendance, results, fees, timetable, and notifications.">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Attendance" value="94%" detail="Current semester" icon={ClipboardCheck} />
        <StatCard label="Result Status" value="Live" detail="Latest exam uploaded" icon={Bell} />
        <StatCard label="Fee Status" value="Paid" detail="No pending dues" icon={ReceiptText} />
        <StatCard label="Next Class" value="10:30" detail="Computer Science" icon={CalendarDays} />
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="text-lg font-semibold">Latest Notifications</h2>
        <div className="mt-4 space-y-3">
          {["Unit test result published", "Library books due this week", "Sports day registration open"].map((item) => (
            <div key={item} className="rounded-lg bg-[var(--field)] p-4 text-sm text-[var(--muted)]">
              {item}
            </div>
          ))}
        </div>
      </div>
    </PageShell>
  );
};

export default StudentDashboard;

