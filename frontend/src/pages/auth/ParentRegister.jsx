import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Hash, Heart, Lock, Mail, MapPin, Phone, User } from "lucide-react";
import toast from "react-hot-toast";
import { registerParent } from "../../api/parentApi";
import ThemeToggle from "../../components/ui/ThemeToggle";

const ParentRegister = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    address: "",
    relation: "father",
    childRollNumber: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const set = (field) => (e) => setForm((c) => ({ ...c, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters");
    if (form.password !== form.confirmPassword) return toast.error("Passwords do not match");

    setSubmitting(true);
    try {
      await registerParent({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        address: form.address,
        relation: form.relation,
        childRollNumber: form.childRollNumber || undefined,
      });
      toast.success("Account created! Please login.");
      navigate("/parent/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = "h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600";
  const wrapCls = "flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all focus-within:border-amber-500";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0f172a] px-4 py-10">
      <div className="absolute -left-20 -top-20 h-80 w-80 rounded-full bg-amber-500/20 blur-3xl" />
      <div className="absolute -bottom-20 -right-20 h-80 w-80 rounded-full bg-orange-500/15 blur-3xl" />
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
        <Link to="/parent/login" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white">
          <ArrowLeft size={16} /> Back to login
        </Link>

        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex rounded-2xl bg-amber-500/15 p-4">
            <Heart size={36} className="text-amber-400" />
          </div>
          <h1 className="text-3xl font-bold text-white">Parent Register</h1>
          <p className="mt-2 text-sm text-gray-400">Create your parent account</p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          {/* Full name */}
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-gray-300">Full Name</span>
            <div className={wrapCls}>
              <User size={16} className="shrink-0 text-gray-500" />
              <input type="text" value={form.name} onChange={set("name")} placeholder="Your full name" className={inputCls} required />
            </div>
          </label>

          {/* Email */}
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-gray-300">Email Address</span>
            <div className={wrapCls}>
              <Mail size={16} className="shrink-0 text-gray-500" />
              <input type="email" value={form.email} onChange={set("email")} placeholder="parent@example.com" className={inputCls} required />
            </div>
          </label>

          {/* Password */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-300">Password</span>
            <div className={wrapCls}>
              <Lock size={16} className="shrink-0 text-gray-500" />
              <input type="password" value={form.password} onChange={set("password")} placeholder="Min 6 characters" className={inputCls} required />
            </div>
          </label>

          {/* Confirm Password */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-300">Confirm Password</span>
            <div className={wrapCls}>
              <Lock size={16} className="shrink-0 text-gray-500" />
              <input type="password" value={form.confirmPassword} onChange={set("confirmPassword")} placeholder="Repeat password" className={inputCls} required />
            </div>
          </label>

          {/* Phone */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-300">Phone <span className="text-gray-600">(optional)</span></span>
            <div className={wrapCls}>
              <Phone size={16} className="shrink-0 text-gray-500" />
              <input type="tel" value={form.phone} onChange={set("phone")} placeholder="9876543210" className={inputCls} />
            </div>
          </label>

          {/* Relation */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-gray-300">Relation</span>
            <select
              value={form.relation}
              onChange={set("relation")}
              className="h-12 w-full rounded-xl border border-gray-700 bg-[#1f2937] px-4 text-sm text-white outline-none focus:border-amber-500"
            >
              <option value="father">Father</option>
              <option value="mother">Mother</option>
              <option value="guardian">Guardian</option>
            </select>
          </label>

          {/* Address */}
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-gray-300">Address <span className="text-gray-600">(optional)</span></span>
            <div className={wrapCls}>
              <MapPin size={16} className="shrink-0 text-gray-500" />
              <input type="text" value={form.address} onChange={set("address")} placeholder="Home address" className={inputCls} />
            </div>
          </label>

          {/* Child roll number */}
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-gray-300">Child's Roll Number <span className="text-gray-600">(optional — can add later)</span></span>
            <div className={wrapCls}>
              <Hash size={16} className="shrink-0 text-gray-500" />
              <input type="text" value={form.childRollNumber} onChange={set("childRollNumber")} placeholder="e.g. STU001" className={inputCls} />
            </div>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-amber-600 font-semibold text-white transition hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-70 sm:col-span-2"
          >
            {submitting ? "Creating account..." : "Create Parent Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link to="/parent/login" className="font-semibold text-amber-400 hover:text-amber-300">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
};

export default ParentRegister;
