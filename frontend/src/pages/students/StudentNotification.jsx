import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import toast from "react-hot-toast";
import { getMyNotifications } from "../../api/studentApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const typeColor = {
  exam: "border-indigo-500",
  fee: "border-yellow-500",
  holiday: "border-emerald-500",
  general: "border-[var(--muted)]",
  urgent: "border-red-500",
};

const StudentNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyNotifications()
      .then((res) => setNotifications(res.data?.data || []))
      .catch((err) => toast.error(err.response?.data?.message || "Notifications not loaded"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <PageShell title="Notifications" subtitle="School notices, exam alerts, and fee reminders.">
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        {notifications.length ? (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`rounded-lg border-l-4 bg-[var(--field)] px-4 py-4 ${typeColor[n.type] || typeColor.general}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="font-semibold text-[var(--text)]">{n.title}</p>
                  <span className="shrink-0 text-xs text-[var(--muted)]">
                    {new Date(n.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {n.message && (
                  <p className="mt-1 text-sm text-[var(--muted)]">{n.message}</p>
                )}
                {n.sentBy && (
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    From: {n.sentBy.name} ({n.sentBy.role})
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Bell size={40} className="text-[var(--muted)]" />
            <p className="text-sm text-[var(--muted)]">No notifications right now.</p>
          </div>
        )}
      </div>
    </PageShell>
  );
};

export default StudentNotifications;
