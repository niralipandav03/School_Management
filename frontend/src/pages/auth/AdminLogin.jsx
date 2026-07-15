import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Shield } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const AdminLogin = () => {
  const navigate = useNavigate();
  const { isAuthenticated, dashboardPath, login, logout } = useAuth();

  const [form, setForm]             = useState({ email: "", password: "" });
  const [showPass, setShowPass]     = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to={dashboardPath} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const path = await login({ email: form.email, password: form.password });
      if (!path.startsWith("/admin")) {
        logout();
        toast.error("This portal is for Admins only. Please use your role's portal.");
        return;
      }
      toast.success("Welcome, Admin!");
      navigate(path, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0a0f1e] px-4 py-10">
      {/* bg blobs */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        {/* Back link */}
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex rounded-2xl p-4 bg-blue-500/15">
              <Shield size={36} className="text-blue-400" />
            </div>
            <h1 className="text-3xl font-extrabold text-white">Admin Sign In</h1>
            <p className="mt-1 text-sm text-gray-400">Restricted access for system administrators</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">Email Address</label>
              <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-blue-500">
                <Mail size={17} className="shrink-0 text-gray-500" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="admin@school.com"
                  className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">Password</label>
              <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-blue-500">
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
              className="flex h-12 w-full items-center justify-center rounded-xl text-sm font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-70 bg-blue-600 hover:bg-blue-500 shadow-blue-500/25"
            >
              {submitting ? "Signing in…" : "Sign In as Admin"}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-gray-600">
            Admin accounts are created by the system administrator only.
          </p>
        </div>
      </div>
    </main>
  );
};

export default AdminLogin;
