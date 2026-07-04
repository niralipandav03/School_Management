import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import toast from "react-hot-toast";
import { getMyTimetable } from "../../api/studentApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const DAY_LABELS = { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday" };

const StudentTimetable = () => {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyTimetable()
      .then((res) => {
        const raw = res.data?.data || [];
        const sorted = [...raw].sort(
          (a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day)
        );
        setTimetable(sorted);
      })
      .catch((err) => toast.error(err.response?.data?.message || "Timetable not loaded"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <PageShell title="Timetable" subtitle="Weekly class schedule from your teacher.">
      {timetable.length ? (
        <div className="space-y-4">
          {timetable.map((day) => (
            <div key={day._id} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
              <div className="bg-indigo-500/10 px-5 py-3">
                <h2 className="font-semibold text-indigo-400">{DAY_LABELS[day.day] || day.day}</h2>
              </div>
              <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
                {(day.periods || []).map((period, i) => (
                  <div key={i} className="rounded-lg border border-[var(--border)] bg-[var(--field)] px-4 py-3 text-sm">
                    <p className="text-xs font-semibold text-indigo-400 mb-1">Period {period.periodNumber || i + 1}</p>
                    <p className="font-medium text-[var(--text)]">
                      {period.subjectName || period.subject?.name || "—"}
                    </p>
                    {(period.startTime || period.endTime) && (
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {period.startTime}{period.startTime && period.endTime ? " – " : ""}{period.endTime}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] py-14 text-center">
          <CalendarDays size={40} className="text-[var(--muted)]" />
          <p className="text-sm text-[var(--muted)]">No timetable assigned yet. Ask your teacher to set one.</p>
        </div>
      )}
    </PageShell>
  );
};

export default StudentTimetable;
