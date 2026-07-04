import { useState } from "react";
import { Bell, Building2, Monitor, Save, Shield } from "lucide-react";
import toast from "react-hot-toast";
import PageShell from "../../components/ui/PageShell";

const TABS = [
  { key: "school", label: "School Info", icon: Building2 },
  { key: "display", label: "Display", icon: Monitor },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "security", label: "Security", icon: Shield },
];

const DEFAULTS = {
  school: {
    schoolName: "School Management System",
    email: "office@school.com",
    phone: "",
    address: "",
    academicYear: "2026-2027",
    principalName: "",
    website: "",
    affiliation: "",
  },
  display: {
    theme: "system",
    dateFormat: "DD/MM/YYYY",
    itemsPerPage: "25",
    currency: "INR",
    timezone: "Asia/Kolkata",
  },
  notifications: {
    feeAlert: true,
    attendanceWarning: true,
    examReminder: true,
    resultPublished: true,
    newAssignment: true,
    generalAnnouncement: true,
    lowAttendanceThreshold: "75",
  },
  security: {
    sessionTimeout: "60",
    requirePasswordChange: false,
    twoFactorEnabled: false,
    loginAlerts: true,
  },
};

const loadSettings = () => {
  try {
    const raw = localStorage.getItem("schoolSettings");
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw);
    return {
      school: { ...DEFAULTS.school, ...parsed.school },
      display: { ...DEFAULTS.display, ...parsed.display },
      notifications: { ...DEFAULTS.notifications, ...parsed.notifications },
      security: { ...DEFAULTS.security, ...parsed.security },
    };
  } catch {
    return DEFAULTS;
  }
};

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center justify-between py-3 border-b border-[var(--border)] last:border-0">
      <span className="text-sm">{label}</span>
      <div
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-indigo-500" : "bg-[var(--border)]"}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
      </div>
    </label>
  );
}

const Settings = () => {
  const [activeTab, setActiveTab] = useState("school");
  const [settings, setSettings] = useState(loadSettings);

  const update = (tab, field, value) =>
    setSettings((cur) => ({ ...cur, [tab]: { ...cur[tab], [field]: value } }));

  const handleSave = () => {
    localStorage.setItem("schoolSettings", JSON.stringify(settings));
    // Apply theme if changed
    const theme = settings.display.theme;
    if (theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
    else if (theme === "light") document.documentElement.setAttribute("data-theme", "light");
    else document.documentElement.removeAttribute("data-theme");
    toast.success("Settings saved successfully");
  };

  const handleReset = () => {
    if (!window.confirm("Reset all settings to defaults?")) return;
    localStorage.removeItem("schoolSettings");
    setSettings(DEFAULTS);
    toast.success("Settings reset to defaults");
  };

  return (
    <PageShell
      title="Settings"
      subtitle="Configure school information, display preferences, notifications, and security."
      actions={
        <div className="flex gap-2">
          <button type="button" onClick={handleReset} className="h-10 rounded-lg border border-[var(--border)] px-4 text-sm text-[var(--muted)] hover:text-[var(--text)]">
            Reset
          </button>
          <button type="button" onClick={handleSave} className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white hover:bg-indigo-400">
            <Save size={16} /> Save
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
        {/* Sidebar tabs */}
        <nav className="flex shrink-0 flex-row gap-1 overflow-x-auto lg:w-48 lg:flex-col">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} type="button" onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap ${activeTab === key ? "bg-indigo-500 text-white" : "text-[var(--muted)] hover:bg-[var(--field)] hover:text-[var(--text)]"}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">

          {/* ── School Info ─── */}
          {activeTab === "school" && (
            <div>
              <h2 className="mb-5 text-lg font-semibold">School Information</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["schoolName", "School Name", "text"],
                  ["email", "School Email", "email"],
                  ["phone", "Phone Number", "tel"],
                  ["academicYear", "Academic Year", "text"],
                  ["principalName", "Principal Name", "text"],
                  ["website", "Website", "url"],
                  ["affiliation", "Affiliation / Board", "text"],
                ].map(([field, label, type]) => (
                  <label key={field} className="block">
                    <span className="mb-2 block text-sm font-medium">{label}</span>
                    <input type={type} value={settings.school[field]}
                      onChange={(e) => update("school", field, e.target.value)}
                      className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none" />
                  </label>
                ))}
                <label className="block sm:col-span-2">
                  <span className="mb-2 block text-sm font-medium">Address</span>
                  <textarea value={settings.school.address} onChange={(e) => update("school", "address", e.target.value)}
                    className="min-h-20 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] p-3 text-sm outline-none" />
                </label>
              </div>
            </div>
          )}

          {/* ── Display ─── */}
          {activeTab === "display" && (
            <div>
              <h2 className="mb-5 text-lg font-semibold">Display Preferences</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Theme</span>
                  <select value={settings.display.theme} onChange={(e) => update("display", "theme", e.target.value)}
                    className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                    <option value="system">System Default</option>
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Date Format</span>
                  <select value={settings.display.dateFormat} onChange={(e) => update("display", "dateFormat", e.target.value)}
                    className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Items Per Page</span>
                  <select value={settings.display.itemsPerPage} onChange={(e) => update("display", "itemsPerPage", e.target.value)}
                    className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                    <option value="10">10</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Currency</span>
                  <select value={settings.display.currency} onChange={(e) => update("display", "currency", e.target.value)}
                    className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Timezone</span>
                  <select value={settings.display.timezone} onChange={(e) => update("display", "timezone", e.target.value)}
                    className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                  </select>
                </label>
              </div>
            </div>
          )}

          {/* ── Notifications ─── */}
          {activeTab === "notifications" && (
            <div>
              <h2 className="mb-5 text-lg font-semibold">Notification Preferences</h2>
              <div className="divide-y divide-[var(--border)]">
                {[
                  ["feeAlert", "Fee due alerts"],
                  ["attendanceWarning", "Low attendance warnings"],
                  ["examReminder", "Exam reminders"],
                  ["resultPublished", "Result published notifications"],
                  ["newAssignment", "New assignment notifications"],
                  ["generalAnnouncement", "General announcements"],
                  ["loginAlerts", "Login activity alerts"],
                ].map(([field, label]) => (
                  <Toggle key={field} checked={!!settings.notifications[field]} label={label}
                    onChange={(v) => update("notifications", field, v)} />
                ))}
              </div>
              <div className="mt-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Low Attendance Threshold (%)</span>
                  <input type="number" min="0" max="100" value={settings.notifications.lowAttendanceThreshold}
                    onChange={(e) => update("notifications", "lowAttendanceThreshold", e.target.value)}
                    className="h-11 w-40 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none" />
                  <p className="mt-1.5 text-xs text-[var(--muted)]">Students below this % will trigger a warning.</p>
                </label>
              </div>
            </div>
          )}

          {/* ── Security ─── */}
          {activeTab === "security" && (
            <div>
              <h2 className="mb-5 text-lg font-semibold">Security Settings</h2>
              <div className="divide-y divide-[var(--border)]">
                {[
                  ["loginAlerts", "Email alerts on new login"],
                  ["requirePasswordChange", "Require password change on first login"],
                  ["twoFactorEnabled", "Two-factor authentication (coming soon)"],
                ].map(([field, label]) => (
                  <Toggle key={field} checked={!!settings.security[field]} label={label}
                    onChange={(v) => update("security", field, v)} />
                ))}
              </div>
              <div className="mt-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">Session Timeout (minutes)</span>
                  <select value={settings.security.sessionTimeout}
                    onChange={(e) => update("security", "sessionTimeout", e.target.value)}
                    className="h-11 w-48 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                    <option value="480">8 hours</option>
                    <option value="0">Never</option>
                  </select>
                </label>
              </div>
              <div className="mt-6 rounded-lg bg-indigo-500/10 p-4 text-sm text-indigo-300">
                <p className="font-medium">Admin credentials</p>
                <p className="mt-1 text-[var(--muted)]">To change the admin password, log out and use the password reset flow, or update directly in the database.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
};

export default Settings;
