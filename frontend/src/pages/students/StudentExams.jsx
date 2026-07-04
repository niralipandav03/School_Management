import { useEffect, useMemo, useState } from "react";
import { BookOpen, CalendarDays, Clock } from "lucide-react";
import toast from "react-hot-toast";
import { getExams } from "../../api/examApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const EXAM_TYPE_LABELS = {
  unit_test: "Unit Test",
  midterm: "Midterm",
  final: "Final",
  practical: "Practical",
  assignment: "Assignment",
};

const fmt = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })
    : "—";

const daysLeft = (date) => {
  const diff = new Date(date) - new Date();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return days;
};

const StudentExams = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("upcoming");

  useEffect(() => {
    getExams()
      .then((res) => setExams(res.data || []))
      .catch((err) => toast.error(err.response?.data?.message || "Exams not loaded"))
      .finally(() => setLoading(false));
  }, []);

  const now = new Date();

  const upcoming = useMemo(
    () => exams.filter((e) => new Date(e.examDate) >= now).sort((a, b) => new Date(a.examDate) - new Date(b.examDate)),
    [exams],
  );

  const past = useMemo(
    () => exams.filter((e) => new Date(e.examDate) < now).sort((a, b) => new Date(b.examDate) - new Date(a.examDate)),
    [exams],
  );

  const displayed = tab === "upcoming" ? upcoming : past;

  if (loading) return <Loader />;

  return (
    <PageShell title="Exams" subtitle="View all scheduled and past exams.">
      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Total Exams</p>
          <h2 className="mt-2 text-3xl font-bold">{exams.length}</h2>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Upcoming</p>
          <h2 className="mt-2 text-3xl font-bold text-indigo-400">{upcoming.length}</h2>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Completed</p>
          <h2 className="mt-2 text-3xl font-bold text-[var(--muted)]">{past.length}</h2>
        </div>
      </div>

      {/* Next exam highlight */}
      {upcoming[0] && (
        <div className="flex items-start gap-4 rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-indigo-500/20 text-indigo-400">
            <CalendarDays size={22} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-400">Next Exam</p>
            <h3 className="mt-0.5 text-lg font-bold">{upcoming[0].name}</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {fmt(upcoming[0].examDate)} &nbsp;·&nbsp; {EXAM_TYPE_LABELS[upcoming[0].examType] || upcoming[0].examType}
              {upcoming[0].section ? ` · Section ${upcoming[0].section}` : ""}
              &nbsp;·&nbsp; Max Marks: {upcoming[0].maxMarks}
            </p>
            {daysLeft(upcoming[0].examDate) === 0 && (
              <span className="mt-2 inline-block rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-semibold text-red-400">Today!</span>
            )}
            {daysLeft(upcoming[0].examDate) === 1 && (
              <span className="mt-2 inline-block rounded-full bg-yellow-500/15 px-2.5 py-0.5 text-xs font-semibold text-yellow-400">Tomorrow</span>
            )}
            {daysLeft(upcoming[0].examDate) > 1 && daysLeft(upcoming[0].examDate) <= 7 && (
              <span className="mt-2 inline-block rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-semibold text-indigo-400">
                In {daysLeft(upcoming[0].examDate)} days
              </span>
            )}
          </div>
        </div>
      )}

      {/* Tabs + List */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-5 flex gap-2">
          {[["upcoming", `Upcoming (${upcoming.length})`], ["past", `Past (${past.length})`]].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`h-9 rounded-lg px-4 text-sm font-semibold transition-colors ${
                tab === key ? "bg-indigo-500 text-white" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {displayed.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12">
            <BookOpen size={40} className="text-[var(--muted)]" />
            <p className="text-sm text-[var(--muted)]">No {tab} exams.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {displayed.map((exam) => {
              const days = daysLeft(exam.examDate);
              const isToday = days === 0;
              const isTomorrow = days === 1;
              const isSoon = days > 0 && days <= 7;
              return (
                <div
                  key={exam._id}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 transition-shadow hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold leading-snug">{exam.name}</h3>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                        isToday
                          ? "bg-red-500/15 text-red-400"
                          : isTomorrow
                          ? "bg-yellow-500/15 text-yellow-400"
                          : isSoon
                          ? "bg-indigo-500/15 text-indigo-400"
                          : tab === "past"
                          ? "bg-[var(--field)] text-[var(--muted)]"
                          : "bg-emerald-500/15 text-emerald-400"
                      }`}
                    >
                      {isToday ? "Today" : isTomorrow ? "Tomorrow" : isSoon ? `${days}d left` : tab === "past" ? "Done" : `${days}d`}
                    </span>
                  </div>
                  <div className="mt-3 space-y-1.5 text-xs text-[var(--muted)]">
                    <div className="flex items-center gap-1.5">
                      <CalendarDays size={13} />
                      {fmt(exam.examDate)}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock size={13} />
                      {EXAM_TYPE_LABELS[exam.examType] || exam.examType}
                    </div>
                    <div className="flex items-center justify-between">
                      <span>
                        Section:{" "}
                        <span className="font-medium text-[var(--text)]">{exam.section || "All"}</span>
                      </span>
                      <span>
                        Marks:{" "}
                        <span className="font-medium text-[var(--text)]">
                          {exam.passingMarks ?? "—"} / {exam.maxMarks ?? "—"}
                        </span>
                      </span>
                    </div>
                  </div>
                  {exam.description && (
                    <p className="mt-3 border-t border-[var(--border)] pt-2 text-xs text-[var(--muted)] line-clamp-2">
                      {exam.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PageShell>
  );
};

export default StudentExams;
