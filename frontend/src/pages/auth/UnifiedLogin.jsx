import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, GraduationCap, Heart, Lock, Mail, School, Shield } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const ROLES = [
  { key: "admin",   label: "Admin",   icon: Shield,        accent: "indigo",  dashPrefix: "/admin"   },
  { key: "teacher", label: "Teacher", icon: School,        accent: "blue",    dashPrefix: "/teacher" },
  { key: "student", label: "Student", icon: GraduationCap, accent: "emerald", dashPrefix: "/student" },
  { key: "parent",  label: "Parent",  icon: Heart,         accent: "amber",   dashPrefix: "/parent"  },
];

const ACCENT = {
  indigo:  { tab: "bg-indigo-600 text-white shadow-indigo-500/30",  focus: "focus-within:border-indigo-500",  btn: "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/25",  icon: "text-indigo-400", ring: "bg-indigo-500/15" },
  blue:    { tab: "bg-blue-600 text-white shadow-blue-500/30",      focus: "focus-within:border-blue-500",    btn: "bg-blue-600 hover:bg-blue-500 shadow-blue-500/25",        icon: "text-blue-400",   ring: "bg-blue-500/15"   },
  emerald: { tab: "bg-emerald-600 text-white shadow-emerald-500/30",focus: "focus-within:border-emerald-500", btn: "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/25",icon: "text-emerald-400",ring: "bg-emerald-500/15"},
  amber:   { tab: "bg-amber-600 text-white shadow-amber-500/30",    focus: "focus-within:border-amber-500",   btn: "bg-amber-600 hover:bg-amber-500 shadow-amber-500/25",      icon: "text-amber-400",  ring: "bg-amber-500/15"  },
};

const UnifiedLogin = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { isAuthenticated, dashboardPath, login, logout } = useAuth();

  const initialRole = ROLES.find((r) => r.key === params.get("role")) ? params.get("role") : "admin";
  const [role, setRole]         = useState(initialRole);
  const [form, setForm]         = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={dashboardPath} replace />;

  const current = ROLES.find((r) => r.key === role);
  const a       = ACCENT[current.accent];
  const Icon    = current.icon;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const path = await login({ email: form.email, password: form.password });
      if (!path.startsWith(current.dashPrefix)) {
        logout();
        toast.error(`This portal is for ${current.label}s only. Please use your role's portal.`);
        return;
      }
      toast.success(`Welcome, ${current.label}!`);
      navigate(path, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => setForm(DEMO[role]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0a0f1e] px-4 py-10">
      {/* bg blobs */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-purple-600/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        {/* Back link */}
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className={`mb-4 inline-flex rounded-2xl p-4 ${a.ring}`}>
              <Icon size={36} className={a.icon} />
            </div>
            <h1 className="text-3xl font-extrabold text-white">Sign In</h1>
            <p className="mt-1 text-sm text-gray-400">Choose your portal and sign in</p>
          </div>

          {/* Role tabs */}
          <div className="mb-6 grid grid-cols-4 gap-1.5 rounded-xl border border-white/8 bg-white/3 p-1.5">
            {ROLES.map(({ key, label, icon: RIcon, accent }) => (
              <button
                key={key}
                onClick={() => { setRole(key); setForm({ email: "", password: "" }); }}
                className={`flex flex-col items-center gap-1 rounded-lg py-2 px-1 text-xs font-semibold transition ${
                  role === key
                    ? `${ACCENT[accent].tab} shadow-lg`
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <RIcon size={16} />
                {label}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">Email Address</label>
              <div className={`flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all ${a.focus}`}>
                <Mail size={17} className="shrink-0 text-gray-500" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder={`${role}@school.com`}
                  className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">Password</label>
              <div className={`flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all ${a.focus}`}>
                <Lock size={17} className="shrink-0 text-gray-500" />
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter password"
                  className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                  required
                />
                <button type="button" onClick={() => setShowPass((s) => !s)} className="shrink-0 text-gray-500 hover:text-gray-300">
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`flex h-12 w-full items-center justify-center rounded-xl text-sm font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-70 ${a.btn}`}
            >
              {submitting ? "Signing in…" : `Sign In as ${current.label}`}
            </button>
          </form>

          {/* Register links */}
          {role !== "admin" && (
            <p className="mt-5 text-center text-sm text-gray-500">
              Don't have an account?{" "}
              <Link to={`/register?role=${role}`} className={`font-semibold transition hover:underline ${a.icon}`}>
                Register as {current.label}
              </Link>
            </p>
          )}
          {role === "admin" && (
            <p className="mt-5 text-center text-xs text-gray-600">
              Admin accounts are created by the system administrator only.
            </p>
          )}
        </div>
      </div>
    </main>
  );
};

export default UnifiedLogin;
