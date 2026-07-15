import { useEffect, useState } from "react";
import { Bell, Plus, Send } from "lucide-react";
import toast from "react-hot-toast";
import { getTeacherNotifications } from "../../api/teacherPanelApi";
import API from "../../api/axios";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const typeColor = {
  exam: "border-blue-600",
  fee: "border-yellow-500",
  holiday: "border-emerald-500",
  general: "border-[var(--muted)]",
  urgent: "border-red-500",
};

const EMPTY_FORM = { title: "", message: "", type: "general", targetRole: "student" };

const TYPE_OPTIONS = [
  { value: "general", label: "General" },
  { value: "exam", label: "Exam" },
  { value: "fee", label: "Fee" },
  { value: "holiday", label: "Holiday" },
  { value: "urgent", label: "Urgent" },
];

const fmt = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";

const TeacherNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    setLoading(true);
    getTeacherNotifications()
      .then((res) => setNotifications(res.data || []))
      .catch((err) => toast.error(err.response?.data?.message || "Notifications not loaded"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const upd = (field, value) => setForm((c) => ({ ...c, [field]: value }));

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Title is required");
    if (!form.message.trim()) return toast.error("Message is required");

    setSaving(true);
    try {
      await API.post("/teachers/notifications", form);
      toast.success("Notification sent");
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send notification");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <PageShell
      title="Notifications"
      subtitle="Send announcements to students or parents, and view all school notices."
      actions={
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-500"
        >
          <Plus size={18} /> New Notification
        </button>
      }
    >
      {showForm && (
        <form onSubmit={handleSend} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="mb-4 text-lg font-semibold">Send Notification</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium">Title *</span>
              <input
                value={form.title}
                onChange={(e) => upd("title", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
                placeholder="e.g. Assignment Due Tomorrow"
                required
              />
            </label>
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-medium">Message *</span>
              <textarea
                value={form.message}
                onChange={(e) => upd("message", e.target.value)}
                className="min-h-24 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] p-3 text-sm outline-none"
                placeholder="Notification details..."
                required
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Type</span>
              <select
                value={form.type}
                onChange={(e) => upd("type", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Send To</span>
              <select
                value={form.targetRole}
                onChange={(e) => upd("targetRole", e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none"
              >
                <option value="student">Students Only</option>
                <option value="parent">Parents Only</option>
                <option value="all">Everyone</option>
              </select>
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="h-10 rounded-lg border border-[var(--border)] px-4 text-sm">
              Cancel
            </button>
            <button
              disabled={saving}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white disabled:opacity-60"
            >
              <Send size={16} />
              {saving ? "Sending…" : "Send"}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-4 text-base font-semibold">All Notifications</h2>
        {notifications.length ? (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`rounded-lg border-l-4 bg-[var(--field)] px-4 py-4 ${typeColor[n.type] || typeColor.general}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="font-semibold text-[var(--text)]">{n.title}</p>
                    {n.message && (
                      <p className="mt-1 text-sm text-[var(--muted)]">{n.message}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-[var(--muted)]">{fmt(n.createdAt)}</span>
                </div>
                {n.sentBy && (
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    From: {n.sentBy.name} ({n.sentBy.role})
                  </p>
                )}
                {n.type && (
                  <span className="mt-2 inline-block rounded-full bg-[var(--field)] border border-[var(--border)] px-2 py-0.5 text-xs capitalize text-[var(--muted)]">
                    {n.type}
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Bell size={40} className="text-[var(--muted)]" />
            <p className="text-sm text-[var(--muted)]">No notifications yet.</p>
          </div>
        )}
      </div>
    </PageShell>
  );
};

export default TeacherNotifications;
