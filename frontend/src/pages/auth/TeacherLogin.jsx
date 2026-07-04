import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Mail, School } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../../components/ui/ThemeToggle";

const TeacherLogin = () => {
  const navigate = useNavigate();
  const { isAuthenticated, dashboardPath, login, logout } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={dashboardPath} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const path = await login({ email: form.email, password: form.password });
      if (!path.startsWith("/teacher")) {
        logout();
        toast.error("This portal is for teachers only. Please use your role's portal.");
        return;
      }
      toast.success("Welcome back, Teacher!");
      navigate(path, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0f172a] px-4 py-10">
      <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-blue-500/25 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />

      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
          <ArrowLeft size={16} /> Back to portals
        </Link>

        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex rounded-2xl bg-blue-500/15 p-4">
            <School size={36} className="text-blue-400" />
          </div>
          <h1 className="text-3xl font-bold text-white">Teacher Login</h1>
          <p className="mt-2 text-sm text-gray-400">Sign in to the teacher portal</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">Email Address</label>
            <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-blue-500">
              <Mail size={18} className="shrink-0 text-gray-500" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="teacher@school.com"
                className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">Password</label>
            <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-blue-500">
              <Lock size={18} className="shrink-0 text-gray-500" />
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Enter password"
                className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-blue-600 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? "Signing in..." : "Sign In as Teacher"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          New teacher?{" "}
          <Link to="/teacher/register" className="font-semibold text-blue-400 hover:text-blue-300">
            Create an account
          </Link>
        </p>

        <div className="mt-5 rounded-xl border border-gray-700/50 bg-[#1f2937]/60 p-4 text-sm text-gray-400">
          <p className="font-medium text-gray-300">Demo credentials</p>
          <p className="mt-1">Email: <span className="text-gray-200">teacher@gmail.com</span></p>
          <p>Password: <span className="text-gray-200">teacher123</span></p>
        </div>
      </div>
    </main>
  );
};

export default TeacherLogin;
