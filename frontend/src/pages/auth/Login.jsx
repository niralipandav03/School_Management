import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  GraduationCap,
  Lock,
  Mail,
} from "lucide-react";

import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../../components/ui/ThemeToggle";

const Login = () => {
  const navigate = useNavigate();

  const { isAuthenticated, dashboardPath } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={dashboardPath} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      const res = await API.post("/auth/login", {
        email: form.email,
        password: form.password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.data));

      toast.success("Login successful");

      const user = res.data.data;

      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } 
      else if (user.role === "teacher") {
        navigate("/teacher/dashboard");
      } 
      else if (user.role === "student") {
        navigate("/student/dashboard");
      }

    } catch (err) {
      console.log(err);
      toast.error("Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0f172a] px-4 py-10 text-white">
      <div className="absolute left-0 top-0 h-72 w-72 rounded-full bg-indigo-500/30 blur-3xl"></div>

      <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-purple-500/30 blur-3xl"></div>

      <div className="absolute right-5 top-5 z-50">
        <ThemeToggle />
      </div>

      <section className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-xl lg:grid-cols-2">
        <div className="hidden flex-col justify-center bg-gradient-to-br from-indigo-600 to-purple-700 p-10 lg:flex">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-2xl bg-white/20 p-3">
              <GraduationCap size={35} />
            </div>

            <h1 className="text-3xl font-bold">
              School ERP
            </h1>
          </div>

          <h2 className="mb-4 text-4xl font-bold leading-tight">
            Manage Your School
            <br />
            Smart & Fast
          </h2>

          <p className="text-white/80">
            Powerful school management dashboard
            with analytics, attendance, fees,
            exams and reports.
          </p>
        </div>
        
        <div className="bg-[#111827]/90 p-8 md:p-12">
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex rounded-2xl bg-indigo-500/20 p-4">
              <GraduationCap
                size={40}
                className="text-indigo-400"
              />
            </div>

            <h2 className="text-3xl font-bold">
              Welcome Back
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Sign in to continue to dashboard
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Email Address
              </label>

              <div className="flex h-14 items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-indigo-500">
                <Mail
                  size={20}
                  className="text-gray-400"
                />

                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email: e.target.value,
                    })
                  }
                  placeholder="admin@school.com"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-gray-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Password
              </label>

              <div className="flex h-14 items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-indigo-500">
                <Lock
                  size={20}
                  className="text-gray-400"
                />

                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      password: e.target.value,
                    })
                  }
                  placeholder="Enter password"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-gray-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-14 w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 font-semibold text-white shadow-lg transition-all hover:scale-[1.02] hover:from-indigo-400 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting
                ? "Signing in..."
                : "Sign In"}
            </button>
            <div className="mt-8 rounded-2xl border border-gray-700 bg-[#1f2937] p-5">
              <h3 className="mb-4 text-center text-lg font-semibold text-indigo-400">
                Login Credentials
              </h3>

              <div className="space-y-4 text-sm text-gray-300">

                {/* Admin */}
                <div className="rounded-xl bg-[#111827] p-4">
                  <p className="font-semibold text-white">
                    👑 Admin Panel
                  </p>

                  <p>Email: admin@gmail.com</p>
                  <p>Password: admin123</p>
                </div>

                {/* Teacher */}
                <div className="rounded-xl bg-[#111827] p-4">
                  <p className="font-semibold text-white">
                    👨‍🏫 Teacher Panel
                  </p>

                  <p>Email: teacher@gmail.com</p>
                  <p>Password: teacher123</p>
                </div>

                {/* Student */}
                <div className="rounded-xl bg-[#111827] p-4">
                  <p className="font-semibold text-white">
                    👨‍🎓 Student Panel
                  </p>

                  <p>Email: student@gmail.com</p>
                  <p>Password: student123</p>
                </div>

              </div>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
};

export default Login;