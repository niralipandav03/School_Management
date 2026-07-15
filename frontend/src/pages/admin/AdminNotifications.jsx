import { useEffect, useState } from "react";
import { Bell, Plus, Send, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import API from "../../api/axios";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const EMPTY_FORM = {
  title: "",
  message: "",
  type: "general",
  targetRole: "student",
};

const TYPE_OPTIONS = [
  { value: "general", label: "General" },
  { value: "exam", label: "Exam" },
  { value: "fee", label: "Fee" },
  { value: "holiday", label: "Holiday" },
  { value: "urgent", label: "Urgent" },
];

const TARGET_OPTIONS = [
  { value: "student", label: "Students Only" },
  { value: "teacher", label: "Teachers Only" },
  { value: "parent", label: "Parents Only" },
  { value: "all", label: "Everyone" },
];

const typeColor = {
  exam: "border-blue-600 bg-blue-600/5",
  fee: "border-yellow-500 bg-yellow-500/5",
  holiday: "border-emerald-500 bg-emerald-500/5",
  general: "border-[var(--border)] bg-[var(--field)]",
  urgent: "border-red-500 bg-red-500/5",
};

const targetBadge = {
  student: "bg-blue-600/15 text-blue-500",
  teacher: "bg-emerald-500/15 text-emerald-400",
  parent: "bg-amber-500/15 text-amber-400",
  all: "bg-yellow-500/15 text-yellow-400",
};

const fmt = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "";

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const loadNotifications = () => {
    setLoading(true);
    API.get("/notifications")
      .then((res) => setNotifications(res.data?.data || []))
      .catch((err) => toast.error(err.response?.data?.message || "Notifications not loaded"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadNotifications(); }, []);

  const upd = (field, value) => setForm((c) => ({ ...c, [field]: value }));

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("Title is required");
    if (!form.message.trim()) return toast.error("Message is required");

    setSaving(true);
    try {
      const res = await API.post("/notifications", form);
      setNotifications((cur) => [res.data?.data, ...cur].filter(Boolean));
      setForm(EMPTY_FORM);
      setShowForm(false);
      toast.success("Notification sent");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send notification");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this notification?")) return;
    try {
      await API.delete(`/notifications/${id}`);
      setNotifications((cur) => cur.filter((n) => n._id !== id));
      toast.success("Notification deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete");
    }
  };

  return (
    <PageShell
      title="Notifications"
      subtitle="Send announcements to students, teachers, parents, or everyone."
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
      {/* Send form */}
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
                placeholder="e.g. Exam Schedule Released"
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
                {TARGET_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="h-10 rounded-lg border border-[var(--border)] px-4 text-sm"
            >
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

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-4">
        {[
          ["Total Sent", notifications.length, ""],
          ["To Students", notifications.filter((n) => n.targetRole === "student" || n.targetRole === "all").length, "text-blue-500"],
          ["To Teachers", notifications.filter((n) => n.targetRole === "teacher" || n.targetRole === "all").length, "text-emerald-400"],
          ["To Parents", notifications.filter((n) => n.targetRole === "parent" || n.targetRole === "all").length, "text-amber-400"],
        ].map(([label, count, cls]) => (
          <div key={label} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-sm text-[var(--muted)]">{label}</p>
            <h2 className={`mt-2 text-2xl font-bold ${cls}`}>{count}</h2>
          </div>
        ))}
      </div>

      {/* List */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-4 text-base font-semibold">Sent Notifications</h2>
        {loading ? (
          <Loader />
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <Bell size={36} className="text-[var(--muted)]" />
            <p className="text-sm text-[var(--muted)]">No notifications sent yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`rounded-lg border-l-4 px-4 py-4 ${typeColor[n.type] || typeColor.general}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[var(--text)]">{n.title}</p>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${targetBadge[n.targetRole] || ""}`}>
                        → {n.targetRole === "all" ? "Everyone" : n.targetRole === "teacher" ? "Teachers" : n.targetRole === "parent" ? "Parents" : "Students"}
                      </span>
                      {n.type && (
                        <span className="rounded-full bg-[var(--field)] px-2 py-0.5 text-xs capitalize text-[var(--muted)]">
                          {n.type}
                        </span>
                      )}
                    </div>
                    {n.message && (
                      <p className="mt-1 text-sm text-[var(--muted)]">{n.message}</p>
                    )}
                    <p className="mt-2 text-xs text-[var(--muted)]">{fmt(n.createdAt)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(n._id)}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-red-400 hover:bg-red-500/10"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
};

export default AdminNotifications;
