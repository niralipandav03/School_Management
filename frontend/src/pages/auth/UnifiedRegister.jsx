import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, Eye, EyeOff, GraduationCap,
  Heart, Lock, Mail, MapPin, School, User, Users,
} from "lucide-react";
import toast from "react-hot-toast";
import API from "../../api/axios";
import { registerParent } from "../../api/parentApi";

/* ── config ─────────────────────────────────────────────────────────── */
const ROLES = [
  { key: "student", label: "Student", icon: GraduationCap, accent: "emerald" },
  { key: "teacher", label: "Teacher", icon: School,        accent: "blue"    },
  { key: "parent",  label: "Parent",  icon: Heart,         accent: "amber"   },
];

const ACCENT = {
  emerald: { tab: "bg-emerald-600 text-white",  focus: "focus-within:border-emerald-500", btn: "bg-emerald-600 hover:bg-emerald-500", icon: "text-emerald-400", ring: "bg-emerald-500/15" },
  blue:    { tab: "bg-blue-600 text-white",     focus: "focus-within:border-blue-500",    btn: "bg-blue-600 hover:bg-blue-500",       icon: "text-blue-400",    ring: "bg-blue-500/15"    },
  amber:   { tab: "bg-amber-600 text-white",    focus: "focus-within:border-amber-500",   btn: "bg-amber-600 hover:bg-amber-500",     icon: "text-amber-400",   ring: "bg-amber-500/15"   },
};

const DEPARTMENTS = [
  "Mathematics", "Science", "Physics", "Chemistry", "Biology",
  "English", "Hindi", "Social Studies", "History", "Geography",
  "Computer Science", "Physical Education", "Arts", "Music",
  "Commerce", "Economics", "Accountancy", "Business Studies",
];

const CLASS_OPTIONS = Array.from({ length: 12 }, (_, i) => `Class ${i + 1}`);

/* ── shared input wrapper ─────────────────────────────────────────────── */
const Field = ({ label, focus, icon: Icon, children, span2 = false, optional = false }) => (
  <label className={`block ${span2 ? "sm:col-span-2" : ""}`}>
    <span className="mb-2 block text-sm font-medium text-gray-300">
      {label} {optional && <span className="text-gray-600">(optional)</span>}
    </span>
    <div className={`flex items-center gap-3 rounded-xl border border-gray-700 bg-[#1f2937] px-4 transition-all ${focus}`}>
      <Icon size={16} className="shrink-0 text-gray-500" />
      {children}
    </div>
  </label>
);

const inputCls = "h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600";

/* ════════════════════════════════════════════════════════════════════════ */
const UnifiedRegister = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const validRole = ROLES.find((r) => r.key === params.get("role"))?.key ?? "student";
  const [role, setRole] = useState(validRole);
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  /* shared */
  const [base, setBase] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  /* student extras */
  const [stu, setStu] = useState({ rollNumber: "", class: "", section: "", phone: "" });
  /* teacher extras */
  const [tch, setTch] = useState({ department: "", phone: "" });
  /* parent extras */
  const [par, setPar] = useState({ fatherName: "", motherName: "", phone: "", address: "", relation: "father", childRollNumber: "", childClass: "", childDivision: "" });

  const setB = (k) => (e) => setBase((p) => ({ ...p, [k]: e.target.value }));
  const setS = (k) => (e) => setStu((p)  => ({ ...p, [k]: e.target.value }));
  const setT = (k) => (e) => setTch((p)  => ({ ...p, [k]: e.target.value }));
  const setP = (k) => (e) => setPar((p)  => ({ ...p, [k]: e.target.value }));

  const current = ROLES.find((r) => r.key === role);
  const a       = ACCENT[current.accent];
  const Icon    = current.icon;

  const switchRole = (k) => {
    setRole(k);
    setBase({ name: "", email: "", password: "", confirmPassword: "" });
  };

  const validate = () => {
    if (base.password.length < 6) { toast.error("Password must be at least 6 characters"); return false; }
    if (base.password !== base.confirmPassword) { toast.error("Passwords do not match"); return false; }
    if (role === "student" && !stu.rollNumber.trim()) { toast.error("Roll number is required"); return false; }
    if (role === "student" && stu.phone && !/^\d{10}$/.test(stu.phone.trim())) {
      toast.error("Phone must be exactly 10 digits"); return false;
    }
    if (role === "teacher" && tch.phone && !/^\d{10}$/.test(tch.phone.trim())) {
      toast.error("Phone must be exactly 10 digits"); return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (role === "student") {
        await API.post("/auth/register-student", {
          name: base.name, email: base.email, password: base.password,
          rollNumber: stu.rollNumber, section: stu.section || undefined,
          className: stu.class || undefined, phone: stu.phone || undefined,
        });
      } else if (role === "teacher") {
        await API.post("/auth/register-teacher", {
          name: base.name, email: base.email, password: base.password,
          department: tch.department || undefined,
          phone: tch.phone || undefined,
        });
      } else {
        await registerParent({
          name: base.name, email: base.email, password: base.password,
          fatherName: par.fatherName || undefined,
          motherName: par.motherName || undefined,
          phone: par.phone || undefined,
          address: par.address || undefined,
          relation: par.relation,
          childRollNumber: par.childRollNumber || undefined,
        });
      }
      toast.success("Account created! Please login.");
      navigate(`/login?role=${role}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0a0f1e] px-4 py-10">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />

      <div className="relative z-10 w-full max-w-lg">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-white">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className={`mb-4 inline-flex rounded-2xl p-4 ${a.ring}`}>
              <Icon size={36} className={a.icon} />
            </div>
            <h1 className="text-3xl font-extrabold text-white">Create Account</h1>
            <p className="mt-1 text-sm text-gray-400">Register for your portal</p>
          </div>

          {/* Role tabs */}
          <div className="mb-7 grid grid-cols-3 gap-1.5 rounded-xl border border-white/8 bg-white/3 p-1.5">
            {ROLES.map(({ key, label, icon: RIcon, accent }) => (
              <button key={key} type="button" onClick={() => switchRole(key)}
                className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                  role === key ? `${ACCENT[accent].tab} shadow-lg` : "text-gray-500 hover:text-gray-300"
                }`}>
                <RIcon size={15} /> {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            {/* ─ COMMON fields ─ */}
            <Field label="Full Name" focus={a.focus} icon={User} span2>
              <input type="text" value={base.name} onChange={setB("name")} placeholder="Your full name" className={inputCls} required />
            </Field>

            <Field label="Email Address" focus={a.focus} icon={Mail} span2>
              <input type="email" value={base.email} onChange={setB("email")} placeholder={`${role}@school.com`} className={inputCls} required />
            </Field>

            <Field label="Password" focus={a.focus} icon={Lock}>
              <input
                type={showPass ? "text" : "password"}
                value={base.password}
                onChange={setB("password")}
                placeholder="Min 6 characters"
                className={inputCls}
                required
              />
              <button type="button" onClick={() => setShowPass((s) => !s)} className="shrink-0 text-gray-500 hover:text-gray-300">
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </Field>

            <Field label="Confirm Password" focus={a.focus} icon={Lock}>
              <input type="password" value={base.confirmPassword} onChange={setB("confirmPassword")} placeholder="Repeat password" className={inputCls} required />
            </Field>

            {/* ─ STUDENT extras ─ */}
            {role === "student" && <>
              <Field label="Roll Number" focus={a.focus} icon={GraduationCap}>
                <input type="text" value={stu.rollNumber} onChange={setS("rollNumber")} placeholder="e.g. STU001" className={inputCls} required />
              </Field>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-gray-300">Class</span>
                <select value={stu.class} onChange={setS("class")}
                  className={`h-12 w-full rounded-xl border border-gray-700 bg-[#1f2937] px-4 text-sm text-white outline-none ${a.focus}`}>
                  <option value="">Select Class</option>
                  {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>

              <Field label="Section / Division" focus={a.focus} icon={Users} optional>
                <input type="text" value={stu.section} onChange={setS("section")} placeholder="e.g. A" className={inputCls} />
              </Field>

              <Field label="Mobile Phone" focus={a.focus} icon={School} optional>
                <input type="tel" value={stu.phone} onChange={setS("phone")} placeholder="9876543210 (10 digits)" maxLength={10} className={inputCls} />
              </Field>
            </>}

            {/* ─ TEACHER extras ─ */}
            {role === "teacher" && <>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-gray-300">Department <span className="text-gray-600">(optional)</span></span>
                <select value={tch.department} onChange={setT("department")}
                  className={`h-12 w-full rounded-xl border border-gray-700 bg-[#1f2937] px-4 text-sm text-white outline-none ${a.focus}`}>
                  <option value="">Select Department</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </label>

              <Field label="Phone" focus={a.focus} icon={School} optional>
                <input type="tel" value={tch.phone} onChange={setT("phone")} placeholder="9876543210 (10 digits)" maxLength={10} className={inputCls} />
              </Field>

              <div className="sm:col-span-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-3">
                <p className="text-[12px] text-blue-300 font-medium">
                  Your Employee ID will be automatically generated by the admin after registration.
                </p>
              </div>
            </>}

            {/* ─ PARENT extras ─ */}
            {role === "parent" && <>
              <Field label="Father's Name" focus={a.focus} icon={User} optional>
                <input type="text" value={par.fatherName} onChange={setP("fatherName")} placeholder="Father's full name" className={inputCls} />
              </Field>

              <Field label="Mother's Name" focus={a.focus} icon={User} optional>
                <input type="text" value={par.motherName} onChange={setP("motherName")} placeholder="Mother's full name" className={inputCls} />
              </Field>

              <Field label="Phone" focus={a.focus} icon={School} optional>
                <input type="tel" value={par.phone} onChange={setP("phone")} placeholder="9876543210" className={inputCls} />
              </Field>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-gray-300">Relation to Child</span>
                <select value={par.relation} onChange={setP("relation")}
                  className={`h-12 w-full rounded-xl border border-gray-700 bg-[#1f2937] px-4 text-sm text-white outline-none ${a.focus}`}>
                  <option value="father">Father</option>
                  <option value="mother">Mother</option>
                  <option value="guardian">Guardian</option>
                </select>
              </label>

              <Field label="Home Address" focus={a.focus} icon={MapPin} span2 optional>
                <input type="text" value={par.address} onChange={setP("address")} placeholder="Home address" className={inputCls} />
              </Field>

              <div className="sm:col-span-2 text-[11px] font-black tracking-[.15em] uppercase text-amber-400/70 pt-1">
                Link Your Child (Optional)
              </div>

              <Field label="Child's Roll Number" focus={a.focus} icon={GraduationCap} optional>
                <input type="text" value={par.childRollNumber} onChange={setP("childRollNumber")} placeholder="e.g. STU001" className={inputCls} />
              </Field>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-gray-300">Child's Class <span className="text-gray-600">(optional)</span></span>
                <select value={par.childClass} onChange={setP("childClass")}
                  className={`h-12 w-full rounded-xl border border-gray-700 bg-[#1f2937] px-4 text-sm text-white outline-none ${a.focus}`}>
                  <option value="">Select Class</option>
                  {CLASS_OPTIONS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>

              <Field label="Child's Division / Section" focus={a.focus} icon={Users} span2 optional>
                <input type="text" value={par.childDivision} onChange={setP("childDivision")} placeholder="e.g. A" className={inputCls} />
              </Field>
            </>}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className={`flex h-12 w-full items-center justify-center rounded-xl text-sm font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-70 sm:col-span-2 ${a.btn}`}
            >
              {submitting ? "Creating account…" : `Create ${current.label} Account`}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link to={`/login?role=${role}`} className={`font-semibold transition hover:underline ${a.icon}`}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default UnifiedRegister;
