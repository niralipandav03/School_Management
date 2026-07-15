import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileBarChart,
  GraduationCap,
  LayoutGrid,
  LogOut,
  Menu,
  ReceiptText,
  School,
  Settings,
  Users,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ui/ThemeToggle";

const navItems = {
  admin: [
    { label: "Dashboard", path: "/admin/dashboard", icon: BarChart3 },
    { label: "Students", path: "/admin/students", icon: GraduationCap },
    { label: "Teachers", path: "/admin/teachers", icon: Users },
    { label: "Standards", path: "/admin/classes", icon: LayoutGrid },
    { label: "Courses", path: "/admin/courses", icon: School },
    { label: "Attendance", path: "/admin/attendance", icon: ClipboardCheck },
    { label: "Exams", path: "/admin/exams", icon: BookOpen },
    { label: "Fees", path: "/admin/fees", icon: ReceiptText },
    { label: "Reports", path: "/admin/reports", icon: FileBarChart },
    { label: "Notifications", path: "/admin/notifications", icon: Bell },
    { label: "Settings", path: "/admin/settings", icon: Settings },
  ],
  teacher: [
    { label: "Dashboard", path: "/teacher/dashboard", icon: BarChart3 },
    { label: "My Classes", path: "/teacher/classes", icon: School },
    { label: "Attendance", path: "/teacher/attendance", icon: ClipboardCheck },
    { label: "Timetable", path: "/teacher/timetable", icon: CalendarDays },
    { label: "Assignments", path: "/teacher/assignments", icon: BookOpen },
    { label: "Exams", path: "/teacher/exams", icon: BookOpen },
    { label: "Results", path: "/teacher/results", icon: FileBarChart },
    { label: "Notifications", path: "/teacher/notifications", icon: Bell },
  ],
  student: [
    { label: "Dashboard", path: "/student/dashboard", icon: BarChart3 },
    { label: "Attendance", path: "/student/attendance", icon: ClipboardCheck },
    { label: "Exams", path: "/student/exams", icon: BookOpen },
    { label: "Assignments", path: "/student/assignments", icon: BookOpen },
    { label: "Results", path: "/student/results", icon: FileBarChart },
    { label: "Fees", path: "/student/fees", icon: ReceiptText },
    { label: "Timetable", path: "/student/timetable", icon: CalendarDays },
    { label: "Notifications", path: "/student/notifications", icon: Bell },
  ],
  parent: [
    { label: "Dashboard", path: "/parent/dashboard", icon: BarChart3 },
    { label: "My Children", path: "/parent/children", icon: Users },
    { label: "Attendance", path: "/parent/attendance", icon: ClipboardCheck },
    { label: "Exams", path: "/parent/exams", icon: BookOpen },
    { label: "Assignments", path: "/parent/assignments", icon: BookOpen },
    { label: "Results", path: "/parent/results", icon: FileBarChart },
    { label: "Fees", path: "/parent/fees", icon: ReceiptText },
    { label: "Notifications", path: "/parent/notifications", icon: Bell },
  ],
};

const RoleLayout = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const items = navItems[user?.role] || navItems.admin;

  const roleLoginPath = {
    admin: "/admin/login",
    teacher: "/teacher/login",
    student: "/student/login",
    parent: "/parent/login",
  };

  const handleLogout = () => {
    const loginPath = roleLoginPath[user?.role] || "/";
    logout();
    toast.success("Logged out");
    navigate(loginPath, { replace: true });
  };

  const sidebar = (
    <aside className="flex h-full w-72 flex-col border-r border-[var(--border)] bg-[var(--surface)] p-4 backdrop-blur">
      <div className="mb-8 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-600 text-white">
            <School size={22} />
          </span>
          <div>
            <h1 className="text-lg font-bold text-[var(--text)]">Growth School</h1>
            <p className="text-xs capitalize text-[var(--muted)]">{user?.role} panel</p>
          </div>
        </div>
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--border)] lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-2">
        {items.map((item) => {
          const LinkIcon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-[var(--muted)] hover:bg-[var(--field)] hover:text-[var(--text)]"
                }`
              }
            >
              <LinkIcon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-4 flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-400 hover:bg-red-500/10"
      >
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:block">{sidebar}</div>

      {open ? (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)}>
          <div className="h-full" onClick={(event) => event.stopPropagation()}>
            {sidebar}
          </div>
        </div>
      ) : null}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/90 px-4 py-4 backdrop-blur sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-lg border border-[var(--border)] lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm text-[var(--muted)]">Welcome back</p>
              <h2 className="truncate text-base font-semibold">{user?.name || "School User"}</h2>
            </div>

            <ThemeToggle />
          </div>
        </header>

        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default RoleLayout;
