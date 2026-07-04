import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowRight, BookOpen, Bus, Calendar, ChevronDown,
  GraduationCap, Heart, Mail, MapPin, Menu,
  MessageSquare, Phone, School, Shield, Star,
  Trophy, Users, X, Zap, CheckCircle2, PlayCircle,
  BarChart3, Bell, ClipboardList, DollarSign,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

/* ── public teachers API (no auth) ───────────────────────────────── */
const fetchPublicTeachers = () =>
  axios.get("http://localhost:5001/api/teachers/public")
    .then((r) => r.data?.data || [])
    .catch(() => []);

/* ── counter hook ─────────────────────────────────────────────────── */
const useCountUp = (target, duration = 2000, started = false) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!started) return;
    let v = 0;
    const step = Math.ceil(target / (duration / 16));
    const t = setInterval(() => {
      v += step;
      if (v >= target) { setCount(target); clearInterval(t); }
      else setCount(v);
    }, 16);
    return () => clearInterval(t);
  }, [target, duration, started]);
  return count;
};

/* ── static data ──────────────────────────────────────────────────── */
const NAV_LINKS = [
  { label: "Home",       href: "#home"       },
  { label: "About",      href: "#about"      },
  { label: "Features",   href: "#features"   },
  { label: "Admissions", href: "#admissions" },
  { label: "Gallery",    href: "#gallery"    },
  { label: "Contact",    href: "#contact"    },
];

const SIGN_IN_PORTALS = [
  { label: "Admin",   icon: Shield,        to: "/login?role=admin",   color: "text-violet-400",  bg: "hover:bg-violet-500/10" },
  { label: "Teacher", icon: School,        to: "/login?role=teacher", color: "text-blue-400",    bg: "hover:bg-blue-500/10"   },
  { label: "Student", icon: GraduationCap, to: "/login?role=student", color: "text-emerald-400", bg: "hover:bg-emerald-500/10"},
  { label: "Parent",  icon: Heart,         to: "/login?role=parent",  color: "text-amber-400",   bg: "hover:bg-amber-500/10"  },
];

const STATS = [
  { val: 5000, suf: "+", label: "Students",   icon: Users,    g: "from-violet-500 to-indigo-500"  },
  { val: 300,  suf: "+", label: "Teachers",   icon: School,   g: "from-blue-500 to-cyan-500"      },
  { val: 50,   suf: "+", label: "Classes",    icon: BookOpen, g: "from-emerald-500 to-teal-500"   },
  { val: 98,   suf: "%", label: "Satisfied",  icon: Trophy,   g: "from-amber-500 to-orange-500"   },
];

const FEATURES = [
  { icon: Users,         label: "Student Management",  desc: "Full student profiles, enrolment records, progress and academic history in one place.", color: "bg-violet-500/15 text-violet-400",  ring: "border-violet-500/20" },
  { icon: School,        label: "Teacher Management",  desc: "Assign classes, manage schedules, track workload and review teacher performance.",       color: "bg-blue-500/15 text-blue-400",     ring: "border-blue-500/20"   },
  { icon: ClipboardList, label: "Attendance Tracking", desc: "Daily digital roll call with real-time parent SMS alerts and monthly trend reports.",     color: "bg-emerald-500/15 text-emerald-400",ring: "border-emerald-500/20"},
  { icon: DollarSign,    label: "Fee Management",      desc: "Online fee payments, automated receipts, due-date reminders and revenue analytics.",      color: "bg-amber-500/15 text-amber-400",   ring: "border-amber-500/20"  },
  { icon: BarChart3,     label: "Exam & Results",      desc: "Schedule exams, upload marks, auto-grade and publish results the moment they are ready.", color: "bg-rose-500/15 text-rose-400",     ring: "border-rose-500/20"   },
  { icon: Bell,          label: "Parent Alerts",       desc: "Broadcast announcements and one-on-one messages to keep every parent always informed.",   color: "bg-purple-500/15 text-purple-400", ring: "border-purple-500/20" },
  { icon: Bus,           label: "Transport Manager",   desc: "Manage bus routes, assign students to stops and send live departure notifications.",       color: "bg-cyan-500/15 text-cyan-400",     ring: "border-cyan-500/20"   },
  { icon: Calendar,      label: "Smart Timetable",     desc: "Visual schedule builder with auto conflict detection and instant sharing to all roles.",   color: "bg-teal-500/15 text-teal-400",     ring: "border-teal-500/20"   },
];

const GALLERY_TABS = [
  { label: "Campus",     emoji: "🏫", items: [{ e:"🏛️",n:"Main Building"},{e:"🔬",n:"Science Lab"},{e:"📖",n:"Library"},{e:"🎭",n:"Auditorium"}],      g:"from-violet-600/40 to-indigo-700/50"  },
  { label: "Events",     emoji: "🎉", items: [{ e:"🎊",n:"Annual Day"},{e:"🏆",n:"Sports Day"},{e:"🎨",n:"Cultural Fest"},{e:"🎓",n:"Graduation"}],   g:"from-rose-600/40 to-pink-700/50"      },
  { label: "Activities", emoji: "🎨", items: [{ e:"🖌️",n:"Art & Craft"},{e:"🎵",n:"Music Room"},{e:"🎬",n:"Drama Club"},{e:"🤖",n:"Robotics"}],    g:"from-amber-600/40 to-orange-700/50"   },
  { label: "Sports",     emoji: "⚽", items: [{ e:"⚽",n:"Football"},{e:"🏏",n:"Cricket"},{e:"🏸",n:"Badminton"},{e:"🏊",n:"Swimming"}],           g:"from-emerald-600/40 to-teal-700/50"   },
];

/* ── Teacher quote pool (rotates by index) ───────────────────────── */
const TEACHER_QUOTES = [
  "Attendance and results now take minutes. The dashboard is intuitive and genuinely saves me hours every week.",
  "Managing class schedules, assignments and marks is so much easier now. I can focus entirely on teaching.",
  "The timetable builder is a game-changer. No more conflicts, and students get instant updates.",
  "Digital attendance with parent alerts has made communication effortless. Parents always stay informed.",
  "Uploading results and tracking student performance is seamless. This platform has transformed my workflow.",
  "From assignments to exam schedules — everything is digital. I spend more time teaching, less on paperwork.",
  "The teacher portal gives me everything I need in one place. It's the most efficient system I've used.",
  "Real-time notifications and result uploads keep students motivated. The platform is truly teacher-friendly.",
  "Marking attendance section-wise by class is so fast now. I complete it in under two minutes every day.",
  "I can view all my classes, sections and student records at a glance. Outstanding system!",
];

const GRAD_POOL = [
  "from-blue-500 to-cyan-500",
  "from-violet-500 to-indigo-500",
  "from-teal-500 to-emerald-500",
  "from-rose-500 to-pink-500",
  "from-amber-500 to-orange-500",
  "from-purple-500 to-violet-500",
  "from-indigo-500 to-blue-500",
  "from-emerald-500 to-teal-500",
  "from-cyan-500 to-blue-500",
  "from-pink-500 to-rose-500",
];

/* ═══════════════════════════════════════════════════════════════════ */
export default function Landing() {
  const { isAuthenticated, dashboardPath } = useAuth();
  const [dropOpen,     setDropOpen]     = useState(false);
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const [scrolled,     setScrolled]     = useState(false);
  const [statsOn,      setStatsOn]      = useState(false);
  const [galleryTab,   setGalleryTab]   = useState(0);
  const [teachers,     setTeachers]     = useState([]);  // dynamic from DB
  const [teachersLoading, setTeachersLoading] = useState(true);
  const dropRef  = useRef(null);
  const statsRef = useRef(null);

  /* fetch public teacher list for testimonials */
  useEffect(() => {
    fetchPublicTeachers().then((data) => {
      setTeachers(data);
      setTeachersLoading(false);
    });
  }, []);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const h = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStatsOn(true); obs.disconnect(); } }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (isAuthenticated) return <Navigate to={dashboardPath} replace />;

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: "#06071a" }}>

      {/* ═══════════════════════════ NAVBAR ══════════════════════════ */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "shadow-2xl shadow-black/40 border-b border-white/8" : ""
      }`}
        style={scrolled ? { background: "rgba(6,7,26,0.96)", backdropFilter: "blur(24px)" } : {}}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-10">

          {/* logo */}
          <a href="#home" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#7c3aed,#4338ca)" }}>
              <GraduationCap size={20} className="text-white" />
            </div>
            <div className="leading-none">
              <p className="font-black text-white text-[15px] tracking-tight">EduAdmin</p>
              <p className="text-[10px] text-gray-500 mt-0.5">School Management System</p>
            </div>
          </a>

          {/* desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map(({ label, href }) => (
              <a key={href} href={href}
                className="px-4 py-2 rounded-xl text-[13px] font-semibold text-gray-400 hover:text-white hover:bg-white/6 transition-all">
                {label}
              </a>
            ))}
          </nav>

          {/* right */}
          <div className="flex items-center gap-3">
            {/* sign-in dropdown */}
            <div className="relative hidden sm:block" ref={dropRef}>
              <button onClick={() => setDropOpen(o => !o)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-bold text-white transition-all hover:opacity-90"
                style={{ background: "linear-gradient(135deg,#7c3aed,#4338ca)", boxShadow: "0 0 20px rgba(124,58,237,.3)" }}>
                Sign In
                <ChevronDown size={13} className={`transition-transform ${dropOpen ? "rotate-180" : ""}`} />
              </button>

              {dropOpen && (
                <div className="absolute right-0 mt-3 w-52 rounded-2xl overflow-hidden border border-white/10"
                  style={{ background: "rgba(10,8,35,.98)", backdropFilter: "blur(20px)", boxShadow: "0 25px 60px rgba(0,0,0,.7)" }}>
                  <p className="px-5 pt-4 pb-2 text-[10px] font-black tracking-[.18em] uppercase text-gray-500">Select Portal</p>
                  {SIGN_IN_PORTALS.map(({ label, icon: Icon, to, color, bg }) => (
                    <Link key={label} to={to} onClick={() => setDropOpen(false)}
                      className={`flex items-center gap-3 px-5 py-3 text-[13px] font-semibold text-gray-300 hover:text-white transition ${bg}`}>
                      <Icon size={15} className={color} />{label} Login
                    </Link>
                  ))}
                  <div className="mx-4 my-3 h-px bg-white/8" />
                  <Link to="/register?role=student" onClick={() => setDropOpen(false)}
                    className="flex items-center gap-2 px-5 pb-4 text-[12px] font-semibold text-violet-400 hover:text-violet-300 transition">
                    New Admission <ArrowRight size={11} />
                  </Link>
                </div>
              )}
            </div>

            {/* mobile toggle */}
            <button onClick={() => setMobileOpen(o => !o)}
              className="lg:hidden h-10 w-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center">
              {mobileOpen ? <X size={17} className="text-gray-300" /> : <Menu size={17} className="text-gray-300" />}
            </button>
          </div>
        </div>

        {/* mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden px-5 pb-5 border-t border-white/8" style={{ background: "rgba(6,7,26,.98)" }}>
            <div className="pt-3 flex flex-col gap-0.5 mb-3">
              {NAV_LINKS.map(({ label, href }) => (
                <a key={href} href={href} onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition">
                  {label}
                </a>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/8">
              {SIGN_IN_PORTALS.map(({ label, icon: Icon, to, color }) => (
                <Link key={label} to={to} onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/5 border border-white/8 text-sm font-semibold text-gray-300 hover:bg-white/10 transition">
                  <Icon size={14} className={color} />{label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* ═══════════════════════════ HERO ════════════════════════════ */}
      <section id="home" className="relative pt-28 pb-0 lg:pt-32 overflow-hidden min-h-screen flex items-center">

        {/* background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0"
            style={{ background: "radial-gradient(ellipse 90% 70% at 60% 40%, rgba(109,40,217,.18) 0%, transparent 65%)" }} />
          <div className="absolute top-0 left-0 right-0 h-full opacity-[.035]"
            style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />
          <div className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none"
            style={{ background: "linear-gradient(to bottom,transparent,#06071a)" }} />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-5 lg:px-10 w-full">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-6 items-center">

            {/* ── LEFT: text ── */}
            <div className="lg:pr-8">
              {/* badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 text-[12px] font-bold"
                style={{ background: "rgba(124,58,237,.15)", border: "1px solid rgba(124,58,237,.3)", color: "#c4b5fd" }}>
                <Zap size={11} className="text-violet-400" />
                Trusted by 500+ Schools Across India
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-[68px] font-black leading-[1.04] tracking-tight">
                <span className="text-white">Learning</span><br />
                <span className="text-white">is now</span>{" "}
                <span style={{ background: "linear-gradient(135deg,#a78bfa,#60a5fa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  smarter
                </span><br />
                <span className="text-white">with </span>
                <span style={{ background: "linear-gradient(135deg,#a78bfa,#34d399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  EduAdmin
                </span>
              </h1>

              <p className="mt-6 text-[17px] text-gray-400 leading-relaxed max-w-[480px]">
                We connect <span className="text-gray-200 font-semibold">students, teachers, parents</span> and{" "}
                <span className="text-gray-200 font-semibold">administrators</span> in one seamless platform — making every school run smarter, faster and more transparently.
              </p>

              {/* checklist */}
              <div className="mt-7 flex flex-col gap-2.5">
                {["Smart attendance & real-time parent alerts", "Online fee payments & automated receipts", "Exam scheduling, grading & instant results"].map(t => (
                  <div key={t} className="flex items-center gap-3 text-[14px] text-gray-400">
                    <CheckCircle2 size={16} className="text-violet-400 shrink-0" />
                    {t}
                  </div>
                ))}
              </div>

              {/* CTAs */}
              <div className="mt-10 flex flex-wrap gap-4">
                <a href="#portals"
                  className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-[14px] font-bold text-white transition hover:scale-[1.03] hover:opacity-95"
                  style={{ background: "linear-gradient(135deg,#7c3aed,#4338ca)", boxShadow: "0 0 32px rgba(124,58,237,.45)" }}>
                  Get Started <ArrowRight size={15} />
                </a>
                <a href="#about"
                  className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-[14px] font-bold text-gray-300 hover:text-white transition hover:bg-white/8"
                  style={{ border: "1px solid rgba(255,255,255,.12)" }}>
                  <PlayCircle size={16} className="text-violet-400" />
                  Learn More
                </a>
              </div>

              {/* trust badges */}
              <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
                <div className="flex -space-x-2">
                  {["from-violet-500 to-indigo-500","from-blue-500 to-cyan-500","from-emerald-500 to-teal-500","from-amber-500 to-orange-500"].map((g,i) => (
                    <div key={i} className={`h-9 w-9 rounded-full border-2 border-[#06071a] bg-gradient-to-br ${g} flex items-center justify-center text-[10px] font-black text-white`}>
                      {["A","T","S","P"][i]}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex gap-0.5">{[1,2,3,4,5].map(i=><Star key={i} size={13} className="fill-amber-400 text-amber-400"/>)}</div>
                  <p className="text-[12px] text-gray-500 mt-0.5">Rated 5/5 by 2,400+ users</p>
                </div>
                <div className="h-8 w-px bg-white/10 hidden sm:block" />
                <div>
                  <p className="text-[20px] font-black text-white">5000+</p>
                  <p className="text-[11px] text-gray-500">Active Students</p>
                </div>
              </div>
            </div>

            {/* ── RIGHT: Illustrated visual ── */}
            <div className="relative flex justify-center lg:justify-end">

              {/* glow blob */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-3xl pointer-events-none"
                style={{ background: "rgba(124,58,237,.2)" }} />

              {/* main card */}
              <div className="relative w-full max-w-[460px]">

                {/* central illustration circle */}
                <div className="relative mx-auto w-72 h-72 sm:w-80 sm:h-80 lg:w-96 lg:h-96">
                  {/* outer ring */}
                  <div className="absolute inset-0 rounded-full border-2 border-dashed border-violet-500/20 animate-spin" style={{ animationDuration: "20s" }} />
                  {/* inner circle bg */}
                  <div className="absolute inset-4 rounded-full"
                    style={{ background: "linear-gradient(135deg,rgba(124,58,237,.25),rgba(67,56,202,.2))", border: "1px solid rgba(124,58,237,.2)", backdropFilter: "blur(10px)" }} />

                  {/* student silhouette illustration (CSS) */}
                  <div className="absolute inset-0 flex flex-col items-center justify-end pb-6">
                    {/* head */}
                    <div className="relative">
                      <div className="h-16 w-16 rounded-full bg-gradient-to-br from-amber-300 to-orange-400 flex items-center justify-center text-2xl shadow-lg">
                        👨‍🎓
                      </div>
                      {/* glow */}
                      <div className="absolute inset-0 rounded-full blur-md opacity-50"
                        style={{ background: "rgba(245,158,11,.4)" }} />
                    </div>
                    {/* body */}
                    <div className="mt-2 w-28 h-36 rounded-t-3xl bg-gradient-to-br from-violet-600/60 to-indigo-600/50 flex flex-col items-center pt-4 gap-2 border-t border-x border-violet-400/20">
                      <GraduationCap size={20} className="text-violet-300" />
                      <p className="text-[10px] font-bold text-violet-200 text-center px-2">EduAdmin<br/>Student</p>
                      <div className="flex gap-1 mt-1">
                        {[1,2,3].map(i => <div key={i} className="h-1.5 w-1.5 rounded-full bg-violet-400/60" />)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* ─ floating badge: top-left ─ */}
                <div className="absolute -top-4 -left-2 sm:-left-8 rounded-2xl px-4 py-3 flex items-center gap-3 min-w-[150px]"
                  style={{ background: "rgba(10,8,35,.9)", border: "1px solid rgba(255,255,255,.12)", backdropFilter: "blur(16px)", boxShadow: "0 8px 32px rgba(0,0,0,.4)" }}>
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center shrink-0">
                    <Users size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xl font-black text-white">5,000+</p>
                    <p className="text-[10px] text-gray-400">Students Enrolled</p>
                  </div>
                </div>

                {/* ─ floating badge: top-right ─ */}
                <div className="absolute -top-2 -right-2 sm:-right-8 rounded-2xl px-4 py-3 flex items-center gap-3"
                  style={{ background: "rgba(10,8,35,.9)", border: "1px solid rgba(255,255,255,.12)", backdropFilter: "blur(16px)", boxShadow: "0 8px 32px rgba(0,0,0,.4)" }}>
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shrink-0">
                    <Trophy size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xl font-black text-white">98%</p>
                    <p className="text-[10px] text-gray-400">Satisfaction</p>
                  </div>
                </div>

                {/* ─ floating badge: bottom-left ─ */}
                <div className="absolute -bottom-4 -left-2 sm:-left-8 rounded-2xl px-4 py-3"
                  style={{ background: "rgba(10,8,35,.9)", border: "1px solid rgba(255,255,255,.12)", backdropFilter: "blur(16px)", boxShadow: "0 8px 32px rgba(0,0,0,.4)" }}>
                  <p className="text-[10px] text-gray-500 mb-1.5 font-semibold">Today's Attendance</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-full bg-white/8 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" style={{ width: "94%" }} />
                    </div>
                    <span className="text-[12px] font-black text-white">94%</span>
                  </div>
                </div>

                {/* ─ floating badge: bottom-right ─ */}
                <div className="absolute -bottom-2 -right-2 sm:-right-8 rounded-2xl px-4 py-3 flex items-center gap-3"
                  style={{ background: "rgba(10,8,35,.9)", border: "1px solid rgba(255,255,255,.12)", backdropFilter: "blur(16px)", boxShadow: "0 8px 32px rgba(0,0,0,.4)" }}>
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shrink-0">
                    <School size={18} className="text-white" />
                  </div>
                  <div>
                    <p className="text-xl font-black text-white">300+</p>
                    <p className="text-[10px] text-gray-400">Expert Teachers</p>
                  </div>
                </div>

                {/* ─ orbiting dots ─ */}
                {[
                  { top: "10%",  left: "-5%",  size: "h-3 w-3", g: "from-violet-500 to-indigo-500" },
                  { top: "50%",  right: "-8%", size: "h-2.5 w-2.5", g: "from-emerald-500 to-teal-500" },
                  { bottom:"15%",left: "5%",   size: "h-2 w-2", g: "from-amber-500 to-orange-500" },
                ].map((d, i) => (
                  <div key={i} className={`absolute ${d.size} rounded-full bg-gradient-to-br ${d.g} animate-pulse`}
                    style={{ top: d.top, left: d.left, right: d.right, bottom: d.bottom, animationDelay: `${i * .7}s` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ STATS ═══════════════════════════ */}
      <section ref={statsRef} className="py-16 relative">
        <div className="absolute inset-0 pointer-events-none border-y border-white/6"
          style={{ background: "rgba(255,255,255,.015)" }} />
        <div className="relative mx-auto max-w-5xl px-5 lg:px-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map(({ val, suf, label, icon: Icon, g }) => {
            const count = useCountUp(val, 2000, statsOn);
            return (
              <div key={label} className="flex flex-col items-center gap-4 text-center">
                <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${g} flex items-center justify-center shadow-lg`}>
                  <Icon size={24} className="text-white" />
                </div>
                <div>
                  <p className="text-4xl font-black text-white">{count.toLocaleString()}{suf}</p>
                  <p className="text-[13px] text-gray-500 mt-1">{label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ═══════════════════════════ ABOUT ═══════════════════════════ */}
      <section id="about" className="py-28 relative overflow-hidden">
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-3xl pointer-events-none"
          style={{ background: "rgba(79,70,229,.07)" }} />
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* left: visual */}
            <div className="relative">
              <div className="absolute inset-0 rounded-3xl blur-2xl"
                style={{ background: "linear-gradient(135deg,rgba(124,58,237,.15),rgba(79,70,229,.1))", transform: "scale(.9)" }} />
              <div className="relative rounded-3xl overflow-hidden border border-white/8"
                style={{ background: "rgba(10,8,35,.8)", backdropFilter: "blur(20px)" }}>
                <div className="p-8">
                  {/* school illustration */}
                  <div className="flex items-center justify-center py-8">
                    <div className="relative">
                      {/* building */}
                      <div className="text-center">
                        <div className="text-8xl mb-2">🏫</div>
                        <p className="text-sm font-bold text-gray-300">EduAdmin School</p>
                        <p className="text-xs text-gray-500 mt-1">Est. 1995 · CBSE Affiliated</p>
                      </div>
                      {/* floating cards around */}
                      <div className="absolute -top-6 -right-16 rounded-xl px-3 py-2 text-center"
                        style={{ background: "rgba(124,58,237,.2)", border: "1px solid rgba(124,58,237,.3)" }}>
                        <p className="text-lg font-black text-white">12</p>
                        <p className="text-[9px] text-gray-400">State Titles</p>
                      </div>
                      <div className="absolute -bottom-4 -left-16 rounded-xl px-3 py-2 text-center"
                        style={{ background: "rgba(16,185,129,.15)", border: "1px solid rgba(16,185,129,.25)" }}>
                        <p className="text-lg font-black text-white">5K+</p>
                        <p className="text-[9px] text-gray-400">Alumni</p>
                      </div>
                    </div>
                  </div>
                  {/* stats row */}
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    {[
                      { v:"98%",  l:"Pass Rate",    g:"from-violet-600/20 to-indigo-600/20", b:"border-violet-500/20" },
                      { v:"150+", l:"Scholarships", g:"from-emerald-600/20 to-teal-600/20",  b:"border-emerald-500/20"},
                      { v:"28yrs",l:"Experience",   g:"from-amber-600/20 to-orange-600/20",  b:"border-amber-500/20"  },
                    ].map(({ v, l, g, b }) => (
                      <div key={l} className={`rounded-2xl border bg-gradient-to-br ${g} ${b} p-4 text-center`}>
                        <p className="text-xl font-black text-white">{v}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* right: text */}
            <div>
              <span className="text-[11px] font-black tracking-[.2em] uppercase text-violet-400">About Our School</span>
              <h2 className="mt-4 text-4xl lg:text-5xl font-black text-white leading-tight">
                Building Tomorrow's<br />
                <span style={{ background: "linear-gradient(135deg,#a78bfa,#67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  Leaders Since 1995
                </span>
              </h2>
              <p className="mt-6 text-[16px] text-gray-400 leading-relaxed">
                Nearly three decades of academic excellence. We blend time-tested values with cutting-edge technology to create an environment where every student thrives.
              </p>
              <p className="mt-4 text-[15px] text-gray-500 leading-relaxed">
                Our dedicated faculty, state-of-the-art infrastructure and a strong parent-alumni network ensure students are prepared not just for exams — but for life beyond them.
              </p>

              <div className="mt-8 flex flex-col gap-3">
                {["CBSE Affiliated & ISO Certified","Smart Classrooms with Digital Boards","24/7 Digital Library Access","AI-Powered Academic Analytics"].map(t => (
                  <div key={t} className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0">
                      <CheckCircle2 size={14} className="text-violet-400" />
                    </div>
                    <span className="text-[14px] text-gray-300">{t}</span>
                  </div>
                ))}
              </div>

              <a href="#features"
                className="mt-10 inline-flex items-center gap-2 px-6 py-3 rounded-xl text-[13px] font-bold text-white transition hover:opacity-90"
                style={{ background: "linear-gradient(135deg,#7c3aed,#4338ca)", boxShadow: "0 0 20px rgba(124,58,237,.35)" }}>
                Explore All Features <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ FEATURES ════════════════════════ */}
      <section id="features" className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none border-y border-white/6"
          style={{ background: "rgba(255,255,255,.015)" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full blur-3xl pointer-events-none"
          style={{ background: "rgba(79,70,229,.06)" }} />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
          <div className="text-center mb-16">
            <span className="text-[11px] font-black tracking-[.2em] uppercase text-violet-400">Platform Features</span>
            <h2 className="mt-4 text-4xl lg:text-5xl font-black text-white">Everything Your School Needs</h2>
            <p className="mt-4 text-gray-500 text-[15px] max-w-xl mx-auto">
              Our all-in-one ERP covers every aspect of school management, keeping all stakeholders seamlessly connected.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map(({ icon: Icon, label, desc, color, ring }) => (
              <div key={label}
                className={`group rounded-3xl border ${ring} p-7 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl cursor-default`}
                style={{ background: "rgba(10,8,35,.7)", backdropFilter: "blur(12px)" }}>
                <div className={`h-13 w-13 rounded-2xl flex items-center justify-center mb-5 h-12 w-12 ${color}`}>
                  <Icon size={22} />
                </div>
                <h3 className="text-[15px] font-bold text-white mb-2">{label}</h3>
                <p className="text-[13px] text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ GALLERY ═════════════════════════ */}
      <section id="gallery" className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 border-y border-white/6 pointer-events-none"
          style={{ background: "rgba(255,255,255,.015)" }} />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
          <div className="text-center mb-12">
            <span className="text-[11px] font-black tracking-[.2em] uppercase text-violet-400">School Gallery</span>
            <h2 className="mt-4 text-4xl lg:text-5xl font-black text-white">Life at EduAdmin School</h2>
            <p className="mt-4 text-gray-500 text-[15px] max-w-xl mx-auto">
              Explore our campus, events, activities and sports culture.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {GALLERY_TABS.map(({ label, emoji }, i) => (
              <button key={label} onClick={() => setGalleryTab(i)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-[13px] font-bold transition-all ${
                  galleryTab === i ? "text-white scale-105" : "text-gray-500 hover:text-gray-300"
                }`}
                style={galleryTab === i
                  ? { background: "linear-gradient(135deg,#7c3aed,#4338ca)", boxShadow: "0 0 20px rgba(124,58,237,.4)" }
                  : { background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.08)" }}>
                {emoji} {label}
              </button>
            ))}
          </div>

          {GALLERY_TABS.map(({ g, items }, gi) => (
            <div key={gi} className={`grid grid-cols-2 lg:grid-cols-4 gap-4 ${galleryTab === gi ? "" : "hidden"}`}>
              {items.map(({ e, n }) => (
                <div key={n}
                  className={`group aspect-square rounded-3xl bg-gradient-to-br ${g} border border-white/10 flex flex-col items-center justify-center gap-3 cursor-pointer hover:scale-105 transition-all duration-300 overflow-hidden relative`}>
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                  <span className="relative z-10 text-5xl drop-shadow-xl">{e}</span>
                  <p className="relative z-10 text-[13px] font-bold text-white">{n}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════ ADMISSIONS ══════════════════════ */}
      <section id="admissions" className="py-20 px-5 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-2 gap-10 items-center rounded-3xl overflow-hidden border border-white/8"
            style={{ background: "rgba(10,8,35,.8)", backdropFilter: "blur(20px)" }}>

            {/* left text */}
            <div className="p-10 lg:p-14">
              <span className="text-[11px] font-black tracking-[.2em] uppercase text-violet-400">Admissions Open</span>
              <h2 className="mt-4 text-4xl lg:text-5xl font-black text-white leading-tight">
                Ready to Join<br />
                <span style={{ background: "linear-gradient(135deg,#a78bfa,#67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  Our School?
                </span>
              </h2>
              <p className="mt-5 text-[15px] text-gray-400 leading-relaxed">
                Applications for 2025–26 are now open. Secure your child's future with world-class education, dedicated mentors and a nurturing community.
              </p>
              <div className="mt-7 flex flex-col gap-3">
                {["Nursery to Class XII","Merit-based Scholarships","Online Application Process","Free Counselling Session"].map(t => (
                  <div key={t} className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-lg bg-emerald-500/15 flex items-center justify-center shrink-0">
                      <CheckCircle2 size={14} className="text-emerald-400" />
                    </div>
                    <span className="text-[14px] text-gray-300">{t}</span>
                  </div>
                ))}
              </div>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link to="/register?role=student"
                  className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-[14px] font-bold text-white transition hover:scale-[1.02]"
                  style={{ background: "linear-gradient(135deg,#7c3aed,#4338ca)", boxShadow: "0 0 28px rgba(124,58,237,.4)" }}>
                  Apply for Admission <ArrowRight size={15} />
                </Link>
                <a href="#contact"
                  className="px-7 py-3.5 rounded-2xl text-[14px] font-bold text-gray-300 hover:text-white hover:bg-white/8 transition"
                  style={{ border: "1px solid rgba(255,255,255,.12)" }}>
                  Contact Us
                </a>
              </div>
            </div>

            {/* right visual */}
            <div className="relative hidden lg:flex items-center justify-center h-full min-h-[400px]"
              style={{ background: "linear-gradient(135deg,rgba(124,58,237,.15),rgba(79,70,229,.1))" }}>
              <div className="absolute inset-0 pointer-events-none opacity-[.04]"
                style={{ backgroundImage: "radial-gradient(rgba(255,255,255,1) 1px,transparent 1px)", backgroundSize: "24px 24px" }} />
              <div className="relative z-10 text-center p-10">
                <div className="text-8xl mb-4">🎓</div>
                <div className="flex flex-wrap justify-center gap-3">
                  {[
                    { e:"📚", l:"Learn" }, { e:"🏆", l:"Achieve" },
                    { e:"🤝", l:"Grow" }, { e:"🌟", l:"Excel" },
                  ].map(({ e, l }) => (
                    <div key={l} className="flex flex-col items-center gap-1 px-5 py-4 rounded-2xl"
                      style={{ background: "rgba(124,58,237,.15)", border: "1px solid rgba(124,58,237,.2)" }}>
                      <span className="text-2xl">{e}</span>
                      <span className="text-[11px] font-bold text-violet-300">{l}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-6 text-sm text-gray-500">Join 5,000+ students already learning</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ TESTIMONIALS ════════════════════ */}
      <section className="py-28 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full blur-3xl pointer-events-none"
          style={{ background: "rgba(124,58,237,.06)" }} />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
          <div className="text-center mb-16">
            <span className="text-[11px] font-black tracking-[.2em] uppercase text-violet-400">Our Teachers</span>
            <h2 className="mt-4 text-4xl lg:text-5xl font-black text-white">What Our Teachers Say</h2>
            <p className="mt-4 text-gray-500 text-[15px] max-w-xl mx-auto">
              Hear from our dedicated faculty who use EduAdmin every day to make teaching effortless.
            </p>
          </div>

          {/* ── loading skeleton ── */}
          {teachersLoading && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="rounded-3xl border border-white/8 p-7 animate-pulse"
                  style={{ background: "rgba(10,8,35,.7)" }}>
                  <div className="flex gap-1 mb-5">{[1,2,3,4,5].map(j=><div key={j} className="h-3 w-3 rounded-full bg-white/10"/>)}</div>
                  <div className="space-y-2 mb-6">
                    <div className="h-3 rounded-full bg-white/8 w-full"/>
                    <div className="h-3 rounded-full bg-white/8 w-5/6"/>
                    <div className="h-3 rounded-full bg-white/8 w-4/6"/>
                  </div>
                  <div className="flex items-center gap-3 pt-5 border-t border-white/8">
                    <div className="h-11 w-11 rounded-2xl bg-white/10 shrink-0"/>
                    <div className="space-y-1.5 flex-1">
                      <div className="h-3 rounded-full bg-white/10 w-2/3"/>
                      <div className="h-2.5 rounded-full bg-white/6 w-1/2"/>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── no teachers yet ── */}
          {!teachersLoading && teachers.length === 0 && (
            <div className="text-center py-16">
              <School size={48} className="mx-auto mb-4 text-gray-600" />
              <p className="text-gray-500 text-[15px]">Teacher testimonials will appear here once teachers are registered.</p>
            </div>
          )}

          {/* ── dynamic teacher cards ── */}
          {!teachersLoading && teachers.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {teachers.map((teacher, idx) => {
                const quote = TEACHER_QUOTES[idx % TEACHER_QUOTES.length];
                const grad  = GRAD_POOL[idx % GRAD_POOL.length];
                return (
                  <div key={teacher._id}
                    className="rounded-3xl border border-white/8 p-7 flex flex-col transition-all duration-300 hover:border-white/16 hover:-translate-y-1"
                    style={{ background: "rgba(10,8,35,.7)", backdropFilter: "blur(16px)" }}>

                    {/* stars */}
                    <div className="flex gap-0.5 mb-5">
                      {[1,2,3,4,5].map(i => <Star key={i} size={14} className="fill-amber-400 text-amber-400" />)}
                    </div>

                    {/* quote */}
                    <p className="text-[14px] text-gray-300 leading-relaxed flex-1">"{quote}"</p>

                    {/* teacher info */}
                    <div className="mt-6 flex items-center gap-3 pt-5 border-t border-white/8">
                      {/* avatar with initials */}
                      <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${grad} flex items-center justify-center text-[12px] font-black text-white shrink-0 shadow-lg`}>
                        {teacher.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14px] font-bold text-white truncate">{teacher.name}</p>
                        <p className="text-[12px] text-gray-500">
                          {teacher.department ? `${teacher.department} Dept.` : "Faculty"}
                          {teacher.joinYear ? ` · Since ${teacher.joinYear}` : ""}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}


          {/* CTA strip */}
          <div className="mt-16 rounded-3xl p-8 flex flex-col sm:flex-row items-center justify-between gap-6"
            style={{ background: "rgba(124,58,237,.1)", border: "1px solid rgba(124,58,237,.2)" }}>
            <div>
              <p className="text-xl font-black text-white">Still not convinced?</p>
              <p className="text-[14px] text-gray-400 mt-1">Talk to our admission team — we'd love to help you.</p>
            </div>
            <div className="flex gap-3 flex-shrink-0">
              <a href="#contact"
                className="px-6 py-3 rounded-xl text-[13px] font-bold text-gray-300 hover:text-white transition"
                style={{ border: "1px solid rgba(255,255,255,.12)", background: "rgba(255,255,255,.05)" }}>
                Contact Us
              </a>
              <Link to="/register?role=student"
                className="flex items-center gap-2 px-6 py-3 rounded-xl text-[13px] font-bold text-white transition hover:opacity-90"
                style={{ background: "linear-gradient(135deg,#7c3aed,#4338ca)", boxShadow: "0 0 20px rgba(124,58,237,.3)" }}>
                Enroll Now <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ FOOTER ══════════════════════════ */}
      <footer id="contact" className="border-t border-white/8 pt-20 pb-10 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-px w-1/2 pointer-events-none"
          style={{ background: "linear-gradient(90deg,transparent,rgba(124,58,237,.6),transparent)" }} />
        <div className="mx-auto max-w-7xl px-5 lg:px-10">

          {/* main grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 pb-12 border-b border-white/8">
            {/* brand */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="h-10 w-10 rounded-2xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg,#7c3aed,#4338ca)" }}>
                  <GraduationCap size={20} className="text-white" />
                </div>
                <div>
                  <p className="font-black text-white text-[15px]">EduAdmin</p>
                  <p className="text-[10px] text-gray-600">School Management</p>
                </div>
              </div>
              <p className="text-[13px] text-gray-500 leading-relaxed mb-6">
                Empowering schools with smart digital tools since 1995. Excellence in education, every single day.
              </p>
              <div className="flex gap-2">
                {[["𝕏","X"],["in","LinkedIn"],["f","Facebook"],["▶","YouTube"]].map(([s]) => (
                  <button key={s} className="h-9 w-9 rounded-xl flex items-center justify-center text-[11px] font-bold text-gray-500 hover:text-white transition hover:scale-110"
                    style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.08)" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* quick links */}
            <div>
              <h4 className="text-[13px] font-bold text-white mb-5 tracking-wide">Quick Links</h4>
              <ul className="space-y-3">
                {[["Home","#home"],["About","#about"],["Features","#features"],["Admissions","#admissions"],["Gallery","#gallery"]].map(([l,h]) => (
                  <li key={l}>
                    <a href={h} className="text-[13px] text-gray-500 hover:text-white transition flex items-center gap-2 group">
                      <span className="h-0.5 w-0 group-hover:w-3 bg-violet-500 transition-all duration-200 rounded-full" />
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* portals */}
            <div>
              <h4 className="text-[13px] font-bold text-white mb-5 tracking-wide">Portals</h4>
              <ul className="space-y-3">
                {[["Admin Portal","/login?role=admin"],["Teacher Portal","/login?role=teacher"],["Student Portal","/login?role=student"],["Parent Portal","/login?role=parent"],["New Admission","/register?role=student"]].map(([l,to]) => (
                  <li key={l}>
                    <Link to={to} className="text-[13px] text-gray-500 hover:text-white transition flex items-center gap-2 group">
                      <span className="h-0.5 w-0 group-hover:w-3 bg-violet-500 transition-all duration-200 rounded-full" />
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* contact */}
            <div>
              <h4 className="text-[13px] font-bold text-white mb-5 tracking-wide">Contact Us</h4>
              <ul className="space-y-4">
                {[
                  [MapPin,  "123 School Road, Education City – 400001"],
                  [Phone,   "+91 98765 43210"],
                  [Mail,    "info@eduadmin.school"],
                  [MessageSquare,"Mon – Sat · 8 AM to 5 PM"],
                ].map(([Icon, text], i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: "rgba(124,58,237,.15)" }}>
                      <Icon size={13} className="text-violet-400" />
                    </div>
                    <span className="text-[13px] text-gray-500 leading-relaxed">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* bottom bar */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[12px] text-gray-600">© {new Date().getFullYear()} EduAdmin School Management System. All rights reserved.</p>
            <div className="flex gap-6">
              {["Privacy Policy","Terms of Use","Sitemap"].map(l => (
                <button key={l} className="text-[12px] text-gray-600 hover:text-gray-400 transition">{l}</button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
