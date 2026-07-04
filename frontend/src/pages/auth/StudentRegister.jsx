import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, GraduationCap, Hash, Lock, Mail, Phone, User } from "lucide-react";
import toast from "react-hot-toast";
import API from "../../api/axios";
import ThemeToggle from "../../components/ui/ThemeToggle";

const StudentRegister = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    rollNumber: "",
    phone: "",
    section: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const set = (field) => (e) => setForm((c) => ({ ...c, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (!form.rollNumber.trim()) {
      toast.error("Roll number is required");
      return;
    }

    setSubmitting(true);
    try {
      await API.post("/auth/register-student", {
        name: form.name,
        email: form.email,
        password: form.password,
        rollNumber: form.rollNumber,
        phone: form.phone,
        section: form.section,
      });
      toast.success("Account created! Please login.");
      navigate("/student/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0f172a] px-4 py-10">
      <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-teal-500/15 blur-3xl" />

      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        <Link to="/student/login" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
          <ArrowLeft size={16} /> Back to login
        </Link>

        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex rounded-2xl bg-emerald-500/15 p-4">
            <GraduationCap size={36} className="text-emerald-400" />
          </div>
          <h1 className="text-3xl font-bold text-white">Student Register</h1>
          <p className="mt-2 text-sm text-gray-400">Create your student account</p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          {/* Full name */}
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-gray-300">Full Name</span>
            <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-emerald-500">
              <User size={16} className="shrink-0 text-gray-500" />
              <input
                type="text"
                value={form.name}
                onChange={set("name")}
                placeholder="Your full name"
                className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                required
              />
            </div>
          </label>

          {/* Email */}
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-gray-300">Email Address</span>
            <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-emerald-500">
              <Mail size={16} className="shrink-0 text-gray-500" />
              <input
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="student@school.com"
                className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                required
              />
            </div>
          </label>

          {/* Password */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-300">Password</span>
            <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-emerald-500">
              <Lock size={16} className="shrink-0 text-gray-500" />
              <input
                type="password"
                value={form.password}
                onChange={set("password")}
                placeholder="Min 6 characters"
                className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                required
              />
            </div>
          </label>

          {/* Confirm Password */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-300">Confirm Password</span>
            <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-emerald-500">
              <Lock size={16} className="shrink-0 text-gray-500" />
              <input
                type="password"
                value={form.confirmPassword}
                onChange={set("confirmPassword")}
                placeholder="Repeat password"
                className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                required
              />
            </div>
          </label>

          {/* Roll Number */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-300">Roll Number</span>
            <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-emerald-500">
              <Hash size={16} className="shrink-0 text-gray-500" />
              <input
                type="text"
                value={form.rollNumber}
                onChange={set("rollNumber")}
                placeholder="e.g. STU001"
                className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
                required
              />
            </div>
          </label>

          {/* Section */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-300">Section <span className="text-gray-600">(optional)</span></span>
            <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-emerald-500">
              <GraduationCap size={16} className="shrink-0 text-gray-500" />
              <input
                type="text"
                value={form.section}
                onChange={set("section")}
                placeholder="e.g. A"
                className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
              />
            </div>
          </label>

          {/* Phone */}
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-gray-300">Phone <span className="text-gray-600">(optional)</span></span>
            <div className="flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-emerald-500">
              <Phone size={16} className="shrink-0 text-gray-500" />
              <input
                type="tel"
                value={form.phone}
                onChange={set("phone")}
                placeholder="+91 9876543210"
                className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-emerald-600 font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-70 sm:col-span-2"
          >
            {submitting ? "Creating account..." : "Create Student Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link to="/student/login" className="font-semibold text-emerald-400 hover:text-emerald-300">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
};

export default StudentRegister;
