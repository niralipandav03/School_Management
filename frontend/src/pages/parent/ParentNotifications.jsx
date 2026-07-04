import { useEffect, useState } from "react";
import { AlertCircle, Bell, BookOpen, Calendar, Info } from "lucide-react";
import toast from "react-hot-toast";
import { getParentNotifications } from "../../api/parentApi";

const typeIcon = {
  general: Info,
  exam: BookOpen,
  fee: AlertCircle,
  holiday: Calendar,
  urgent: AlertCircle,
};

const typeBadge = {
  general: "bg-blue-500/15 text-blue-400",
  exam: "bg-purple-500/15 text-purple-400",
  fee: "bg-red-500/15 text-red-400",
  holiday: "bg-green-500/15 text-green-400",
  urgent: "bg-orange-500/15 text-orange-400",
};

const ParentNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getParentNotifications()
      .then((res) => setNotifications(res.data || []))
      .catch(() => toast.error("Failed to load notifications"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Notifications</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">School announcements and updates</p>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Loading…</p>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <Bell size={40} className="text-[var(--muted)]" />
          <p className="text-[var(--muted)]">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => {
            const Icon = typeIcon[n.type] || Info;
            return (
              <div key={n._id} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                <div className="flex items-start gap-4">
                  <div className={`mt-0.5 shrink-0 rounded-xl p-2.5 ${typeBadge[n.type] || "bg-gray-500/15 text-gray-400"}`}>
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-[var(--text)]">{n.title}</h3>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${typeBadge[n.type] || "bg-gray-500/15 text-gray-400"}`}>
                        {n.type}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[var(--muted)]">{n.message}</p>
                    <p className="mt-2 text-xs text-[var(--muted)]">
                      {n.sentBy?.name ? `By ${n.sentBy.name}` : "School"} · {new Date(n.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ParentNotifications;
