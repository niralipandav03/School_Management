import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { getTeacherTimetable, manageTeacherTimetable } from "../../api/teacherPanelApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const DAY_LABELS = { monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday", thursday: "Thursday", friday: "Friday", saturday: "Saturday" };
const EMPTY_PERIOD = { periodNumber: 1, startTime: "", endTime: "", subjectName: "" };

const TeacherTimetable = () => {
  const [section, setSection] = useState("");
  const [day, setDay] = useState("monday");
  const [periods, setPeriods] = useState([{ ...EMPTY_PERIOD }]);
  const [saving, setSaving] = useState(false);
  const [timetable, setTimetable] = useState([]);
  const [loadingView, setLoadingView] = useState(false);
  const [viewSection, setViewSection] = useState("");

  const addPeriod = () =>
    setPeriods((cur) => [...cur, { periodNumber: cur.length + 1, startTime: "", endTime: "", subjectName: "" }]);

  const removePeriod = (idx) => setPeriods((cur) => cur.filter((_, i) => i !== idx));

  const updatePeriod = (idx, field, value) =>
    setPeriods((cur) => cur.map((p, i) => (i === idx ? { ...p, [field]: value } : p)));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!section.trim()) return toast.error("Section is required");
    const valid = periods.every((p) => p.subjectName.trim());
    if (!valid) return toast.error("Each period needs a subject name");

    setSaving(true);
    try {
      await manageTeacherTimetable({ section: section.trim(), day, periods });
      toast.success(`Timetable saved for ${section} — ${DAY_LABELS[day]}`);
      if (viewSection === section.trim()) loadTimetable(section.trim());
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const loadTimetable = (sec) => {
    if (!sec.trim()) return toast.error("Enter a section to view");
    setLoadingView(true);
    getTeacherTimetable({ section: sec.trim() })
      .then((res) => { setTimetable(res.data || []); setViewSection(sec.trim()); })
      .catch((err) => toast.error(err.response?.data?.message || "Not loaded"))
      .finally(() => setLoadingView(false));
  };

  const dayOrder = DAYS.reduce((acc, d, i) => ({ ...acc, [d]: i }), {});
  const sorted = [...timetable].sort((a, b) => dayOrder[a.day] - dayOrder[b.day]);

  return (
    <PageShell title="Timetable" subtitle="Create and send timetables to students by section.">
      {/* Create / Update Form */}
      <form onSubmit={handleSave} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-4 text-lg font-semibold">Set Timetable Entry</h2>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Section *</span>
            <input value={section} onChange={(e) => setSection(e.target.value)}
              className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
              placeholder="e.g. A, 10-B, Grade-5" required />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium">Day *</span>
            <select value={day} onChange={(e) => setDay(e.target.value)}
              className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
              {DAYS.map((d) => <option key={d} value={d}>{DAY_LABELS[d]}</option>)}
            </select>
          </label>
        </div>

        <div className="space-y-3">
          {periods.map((period, idx) => (
            <div key={idx} className="grid gap-3 rounded-lg bg-[var(--field)] p-3 sm:grid-cols-[auto_1fr_1fr_1fr_auto]">
              <div className="flex items-center">
                <span className="text-sm font-semibold text-[var(--muted)]">P{idx + 1}</span>
              </div>
              {[
                ["startTime", "Start", "time"],
                ["endTime", "End", "time"],
                ["subjectName", "Subject *", "text"],
              ].map(([field, placeholder, type]) => (
                <input key={field} type={type} value={period[field]} placeholder={placeholder}
                  onChange={(e) => updatePeriod(idx, field, e.target.value)}
                  className="h-10 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm outline-none"
                  required={field === "subjectName"} />
              ))}
              {periods.length > 1 && (
                <button type="button" onClick={() => removePeriod(idx)}
                  className="grid h-10 w-10 place-items-center rounded-lg text-red-400 hover:bg-red-500/10">
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={addPeriod}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm">
            <Plus size={16} /> Add Period
          </button>
          <button disabled={saving}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white disabled:opacity-60">
            <Save size={16} />{saving ? "Saving…" : "Save Timetable"}
          </button>
        </div>
      </form>

      {/* View Timetable */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-4 text-lg font-semibold">View Timetable</h2>
        <div className="mb-4 flex gap-3">
          <input value={viewSection} onChange={(e) => setViewSection(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadTimetable(viewSection)}
            className="h-11 max-w-xs flex-1 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
            placeholder="Enter section to view" />
          <button type="button" onClick={() => loadTimetable(viewSection)}
            className="h-11 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white hover:bg-indigo-400">
            Load
          </button>
        </div>

        {loadingView ? <Loader /> : sorted.length ? (
          <div className="space-y-4">
            {sorted.map((entry) => (
              <div key={entry._id} className="rounded-lg border border-[var(--border)] overflow-hidden">
                <div className="bg-indigo-500/10 px-4 py-2">
                  <h3 className="font-semibold capitalize">{DAY_LABELS[entry.day]}</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[480px] text-left text-sm">
                    <thead className="text-[var(--muted)]">
                      <tr className="border-b border-[var(--border)]">
                        <th className="px-4 py-2 font-medium">Period</th>
                        <th className="px-4 py-2 font-medium">Time</th>
                        <th className="px-4 py-2 font-medium">Subject</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(entry.periods || []).map((p, i) => (
                        <tr key={i} className="border-b border-[var(--border)] last:border-0">
                          <td className="px-4 py-3 font-medium">P{p.periodNumber}</td>
                          <td className="px-4 py-3 text-[var(--muted)]">
                            {p.startTime && p.endTime ? `${p.startTime} – ${p.endTime}` : "—"}
                          </td>
                          <td className="px-4 py-3">{p.subjectName || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        ) : viewSection ? (
          <p className="text-sm text-[var(--muted)]">No timetable found for section "{viewSection}".</p>
        ) : null}
      </div>
    </PageShell>
  );
};

export default TeacherTimetable;
