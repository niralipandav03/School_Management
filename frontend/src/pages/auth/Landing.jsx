import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowRight, BookOpen, ChevronDown, ChevronLeft, ChevronRight,
  GraduationCap, Heart, Mail, MapPin, Menu, MessageSquare, Moon,
  Phone, School, Shield, Star, Sun, Trophy, Users, X,
  CheckCircle2, PlayCircle, DollarSign, Plus, Minus,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

/* ── API ──────────────────────────────────────────────────── */
const fetchPublicTeachers = () =>
  axios.get("http://localhost:5001/api/teachers/public")
    .then(r => r.data?.data || [])
    .catch(() => []);

/* ── counter hook ─────────────────────────────────────────── */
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

/* ── stat item ── */
function StatItem({ val, suf, label, icon: Icon, started }) {
  const count = useCountUp(val, 2000, started);
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center">
        <Icon size={26} className="text-white" />
      </div>
      <p className="text-4xl font-black text-white tabular-nums">
        {count.toLocaleString()}{suf}
      </p>
      <p className="text-[13px] text-blue-100 font-medium">{label}</p>
    </div>
  );
}

/* ── static data ──────────────────────────────────────────── */
const NAV_LINKS = [
  { label: "Home",       href: "#home"       },
  { label: "Courses",    href: "#courses"    },
  { label: "Academics",  href: "#about"      },
  { label: "Admissions", href: "#admissions" },
  { label: "Faculty",    href: "#teachers"   },
  { label: "Blog",       href: "#blog"       },
  { label: "Contact",    href: "#contact"    },
];

const SIGN_IN_PORTALS = [
  { label: "Admin",   icon: Shield,        to: "/admin/login",        color: "text-violet-600", bg: "hover:bg-violet-50 dark:hover:bg-violet-900/20"  },
  { label: "Teacher", icon: School,        to: "/login?role=teacher", color: "text-blue-600",   bg: "hover:bg-blue-50 dark:hover:bg-blue-900/20"      },
  { label: "Student", icon: GraduationCap, to: "/login?role=student", color: "text-emerald-600",bg: "hover:bg-emerald-50 dark:hover:bg-emerald-900/20"},
  { label: "Parent",  icon: Heart,         to: "/login?role=parent",  color: "text-amber-600",  bg: "hover:bg-amber-50 dark:hover:bg-amber-900/20"    },
];

const HERO_SLIDES = [
  {
    img: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1400&q=80",
    badge: "Welcome to Growth School",
    headline: "Start Your Beautiful",
    highlight: "And Bright Future",
    sub: "We connect students, teachers, parents and administrators in one seamless platform — making every school run smarter, faster and more transparently.",
  },
  {
    img: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1400&q=80",
    badge: "Excellence in Education",
    headline: "Excellence in",
    highlight: "Education Awaits",
    sub: "Empowering students with world-class facilities, dedicated mentors and an innovative learning environment built for tomorrow.",
  },
  {
    img: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=1400&q=80",
    badge: "Join 5000+ Students",
    headline: "Learn, Grow and",
    highlight: "Achieve Success",
    sub: "Join thousands of students who have transformed their futures through quality education, hands-on experience and passionate faculty.",
  },
];

const FEATURE_CARDS = [
  { num: "01", icon: Trophy,     title: "Scholarship Facility",  desc: "Merit-based scholarships and need-based financial aid to ensure every deserving student gets the best education." },
  { num: "02", icon: School,     title: "Skilled Lecturers",     desc: "Highly qualified faculty with years of experience, dedicated to making every lesson impactful and inspiring."       },
  { num: "03", icon: BookOpen,   title: "Book Library Facility", desc: "Extensive digital and physical library with thousands of titles, open 24/7 for all enrolled students."              },
  { num: "04", icon: DollarSign, title: "Affordable Price",      desc: "World-class education at transparent, competitive fees with flexible payment options for every family."               },
];

const STATS = [
  { val: 500,  suf: "+", label: "Total Courses",   icon: BookOpen },
  { val: 1900, suf: "+", label: "Our Students",    icon: Users    },
  { val: 750,  suf: "+", label: "Total Lecturers", icon: School   },
  { val: 30,   suf: "",  label: "Win Awards",      icon: Trophy   },
];

const MOCK_COURSES = [
  { id: "1", title: "Acting And Drama",         category: "Arts",     rating: 4, reviews: 48,  img: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&q=80", tag: "49 Students"  },
  { id: "2", title: "Art And Design",           category: "Design",   rating: 4, reviews: 31,  img: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=500&q=80", tag: "62 Students"  },
  { id: "3", title: "Biology And Conservation", category: "Science",  rating: 5, reviews: 55,  img: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=500&q=80", tag: "37 Students"  },
  { id: "4", title: "Business Management",      category: "Business", rating: 4, reviews: 72,  img: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&q=80", tag: "89 Students"  },
  { id: "5", title: "Computer Science",         category: "Tech",     rating: 5, reviews: 110, img: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&q=80", tag: "120 Students" },
  { id: "6", title: "Mathematics",              category: "Science",  rating: 4, reviews: 64,  img: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=500&q=80", tag: "75 Students"  },
];

const ABOUT_ITEMS = [
  { icon: BookOpen, title: "Education Services",  desc: "Comprehensive academic programs covering sciences, humanities, commerce and vocational streams, aligned with modern curriculum standards." },
  { icon: Users,    title: "International Hub",   desc: "Exchange programs, global certifications and partnerships with leading international schools to prepare students for a global future."    },
];

const FAQS = [
  { q: "What grades / classes does your school offer?",
    a: "We offer comprehensive education from Nursery through Class XII, following the CBSE curriculum with state-of-the-art facilities and qualified staff in all subjects." },
  { q: "How do I apply for admission?",
    a: "You can apply online through our student registration portal. Click 'Apply Now', fill in the required details and our admissions team will contact you within 48 hours." },
  { q: "What scholarships are available?",
    a: "We offer merit-based scholarships for academically outstanding students, sports scholarships for athletes, and need-based financial assistance for deserving families." },
  { q: "How does the online parent portal work?",
    a: "Parents receive a dedicated login to track attendance, view exam results, pay fees online and receive real-time notifications about their child's academic progress." },
  { q: "What are the school timings?",
    a: "School runs Monday to Saturday from 8:00 AM to 2:30 PM. Extracurricular activities continue till 5:00 PM. Administrative office hours are 8 AM to 5 PM." },
];

const BLOGS = [
  { id: 1, cat: "Admissions", date: "Mar 15, 2025", title: "Applications Open for Academic Year 2025-26 — Apply Now",     desc: "Secure your child's future with world-class education. Online applications are open for Nursery through Class XII.",   img: "https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=600&q=80" },
  { id: 2, cat: "Events",     date: "Feb 28, 2025", title: "Annual Sports Day 2025: Highlights, Champions & Memories",    desc: "Our biggest sports event of the year was a huge success! Students showcased incredible talent and sportsmanship.",     img: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600&q=80" },
  { id: 3, cat: "Academic",   date: "Jan 20, 2025", title: "Board Exam Results: Our Students Achieve Outstanding Scores", desc: "We are proud to announce that 98% of Class XII students passed with distinction in the latest board examinations.",    img: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600&q=80" },
];

const TEACHER_QUOTES = [
  "Attendance and results now take minutes. The dashboard is intuitive and saves me hours every week.",
  "Managing class schedules, assignments and marks is so much easier. I can focus entirely on teaching.",
  "The timetable builder is a game-changer. No more conflicts, and students get instant updates.",
  "Digital attendance with parent alerts has made communication effortless. Parents stay informed.",
  "Uploading results and tracking student performance is seamless. This platform transformed my workflow.",
  "From assignments to exam schedules — everything is digital. I spend more time teaching.",
  "The teacher portal gives me everything I need in one place. The most efficient system I've used.",
  "Real-time notifications and result uploads keep students motivated. Truly teacher-friendly.",
];

const GRAD_POOL = [
  "from-blue-400 to-cyan-500",
  "from-violet-400 to-indigo-500",
  "from-teal-400 to-emerald-500",
  "from-rose-400 to-pink-500",
  "from-amber-400 to-orange-500",
  "from-purple-400 to-violet-500",
  "from-indigo-400 to-blue-500",
  "from-emerald-400 to-teal-500",
];

const TESTIMONIALS = [
  { name: "Riya Sharma",  role: "Class XII Student", text: "Growth School has completely transformed how I track my studies. Real-time results and attendance make everything so transparent."    },
  { name: "Arjun Mehta",  role: "Class X Student",   text: "The exam schedule and result upload feature is incredible. I always know where I stand academically."                            },
  { name: "Priya Patel",  role: "Parent",             text: "Being able to track my child's attendance and fees online gives me complete peace of mind. Outstanding platform!"               },
  { name: "Rahul Gupta",  role: "Class XI Student",   text: "Timetable updates and assignment notifications help me stay on top of everything without missing a beat."                       },
  { name: "Sunita Joshi", role: "Parent",             text: "The parent portal is easy to use and I love receiving instant alerts about my daughter's school activities."                    },
  { name: "Aditya Kumar", role: "Class XII Student",  text: "Checking my results and downloading mark sheets online is so convenient. Growth School is truly student-friendly."                  },
];

/* ══════════════════════════════════════════════════════════ */
export default function Landing() {
  const { isAuthenticated, dashboardPath } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [dropOpen,        setDropOpen]        = useState(false);
  const [mobileOpen,      setMobileOpen]      = useState(false);
  const [scrolled,        setScrolled]        = useState(false);
  const [heroSlide,       setHeroSlide]       = useState(0);
  const [statsOn,         setStatsOn]         = useState(false);
  const [openFaq,         setOpenFaq]         = useState(null);
  const [teachers,        setTeachers]        = useState([]);
  const [teachersLoading, setTeachersLoading] = useState(true);

  const dropRef  = useRef(null);
  const statsRef = useRef(null);

  useEffect(() => {
    fetchPublicTeachers().then(d => { setTeachers(d); setTeachersLoading(false); });
  }, []);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const h = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setStatsOn(true); obs.disconnect(); }
    }, { threshold: 0.3 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const t = setInterval(() => setHeroSlide(s => (s + 1) % HERO_SLIDES.length), 5500);
    return () => clearInterval(t);
  }, []);

  if (isAuthenticated) return <Navigate to={dashboardPath} replace />;

  const slide = HERO_SLIDES[heroSlide];

  return (
    <div
      className="min-h-screen overflow-x-hidden bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100"
      style={{ fontFamily: "Inter, system-ui, sans-serif" }}
    >

      {/* ══ NAVBAR ════════════════════════════════════════════════ */}
      <header className={`sticky top-0 z-50 bg-white dark:bg-gray-900 transition-all duration-300 ${
        scrolled ? "shadow-md dark:shadow-gray-900/80" : "border-b border-gray-100 dark:border-gray-800"
      }`}>
        <div className="mx-auto max-w-7xl px-5 lg:px-10 flex items-center justify-between h-16 lg:h-[72px]">

          {/* Logo */}
          <a href="#home" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="h-10 w-10 rounded-xl bg-blue-700 flex items-center justify-center">
              <GraduationCap size={22} className="text-white" />
            </div>
            <div className="leading-none">
              <p className="font-black text-blue-800 dark:text-blue-400 text-[17px] tracking-tight">Growth School</p>
              <p className="text-[9px] text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">School Management</p>
            </div>
          </a>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {NAV_LINKS.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                className="px-3.5 py-2 rounded-lg text-[13px] font-bold text-gray-600 dark:text-white hover:text-blue-700 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all"
              >
                {label}
              </a>
            ))}
          </nav>

          {/* Right */}
          <div className="flex items-center gap-2.5">
            {/* Sign-in dropdown */}
            <div className="relative hidden sm:block" ref={dropRef}>
              <button onClick={() => setDropOpen(o => !o)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
                Sign In
                <ChevronDown size={13} className={`transition-transform ${dropOpen ? "rotate-180" : ""}`} />
              </button>

              {dropOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-2xl z-50">
                  <p className="px-4 pt-3.5 pb-1.5 text-[10px] font-black tracking-[.18em] uppercase text-gray-400 dark:text-gray-500">Select Portal</p>
                  {SIGN_IN_PORTALS.map(({ label, icon: Icon, to, color, bg }) => (
                    <Link key={label} to={to} onClick={() => setDropOpen(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 text-[13px] font-semibold text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white transition-colors ${bg}`}>
                      <Icon size={14} className={color} />{label} Login
                    </Link>
                  ))}
                  <div className="mx-4 my-2 h-px bg-gray-100 dark:bg-gray-700" />
                  <Link to="/register?role=student" onClick={() => setDropOpen(false)}
                    className="flex items-center gap-1.5 px-4 pb-3.5 text-[12px] font-semibold text-blue-600 hover:text-blue-700 transition">
                    New Admission <ArrowRight size={11} />
                  </Link>
                </div>
              )}
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="h-10 w-10 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <Link to="/register?role=student"
              className="hidden sm:flex items-center gap-1.5 px-5 py-2.5 rounded-lg text-[13px] font-bold text-white bg-amber-500 hover:bg-amber-600 transition-all shadow-sm">
              Get Started
            </Link>

            {/* Mobile menu toggle */}
            <button onClick={() => setMobileOpen(o => !o)}
              className="lg:hidden h-10 w-10 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center">
              {mobileOpen
                ? <X    size={17} className="text-gray-600 dark:text-gray-300" />
                : <Menu size={17} className="text-gray-600 dark:text-gray-300" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 px-5 pb-5">
            <div className="pt-3 flex flex-col gap-0.5 mb-3">
              {NAV_LINKS.map(({ label, href }) => (
                <a key={href} href={href} onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition">
                  {label}
                </a>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
              {SIGN_IN_PORTALS.map(({ label, icon: Icon, to, color }) => (
                <Link key={label} to={to} onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-4 py-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                  <Icon size={14} className={color} />{label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* ══ HERO ══════════════════════════════════════════════════ */}
      <section id="home" className="relative h-[540px] lg:h-[650px] overflow-hidden">
        <div className="absolute inset-0 transition-all duration-1000"
          style={{ backgroundImage: `url(${slide.img})`, backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="absolute inset-0 bg-blue-900/72" />
        <div className="absolute inset-0 opacity-[.04]"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)", backgroundSize: "48px 48px" }} />

        <div className="relative z-10 mx-auto max-w-7xl px-5 lg:px-10 h-full flex items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-[12px] font-semibold text-white">{slide.badge}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-black text-white leading-[1.08] tracking-tight">
              {slide.headline}<br />
              <span className="text-amber-400">{slide.highlight}</span>
            </h1>
            <p className="mt-5 text-blue-100 text-[15px] lg:text-[16px] leading-relaxed max-w-lg">{slide.sub}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="#courses"
                className="flex items-center gap-2 px-7 py-3.5 rounded-full text-[14px] font-bold text-white bg-blue-600 hover:bg-blue-500 transition-all shadow-lg shadow-blue-900/40">
                Explore Courses <ArrowRight size={15} />
              </a>
              <a href="#about"
                className="flex items-center gap-2 px-7 py-3.5 rounded-full text-[14px] font-bold text-white border-2 border-white/30 hover:bg-white/10 transition-all">
                <PlayCircle size={16} className="text-amber-400" /> Learn More
              </a>
            </div>
          </div>
        </div>

        <button onClick={() => setHeroSlide(s => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          className="absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white transition z-10">
          <ChevronLeft size={20} />
        </button>
        <button onClick={() => setHeroSlide(s => (s + 1) % HERO_SLIDES.length)}
          className="absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white transition z-10">
          <ChevronRight size={20} />
        </button>
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} onClick={() => setHeroSlide(i)}
              className={`h-2 rounded-full transition-all duration-300 ${i === heroSlide ? "w-8 bg-amber-400" : "w-2 bg-white/30"}`} />
          ))}
        </div>
      </section>

      {/* ══ FEATURE CARDS ═════════════════════════════════════════ */}
      <section className="py-14 bg-white dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-5 lg:px-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURE_CARDS.map(({ num, icon: Icon, title, desc }) => (
            <div key={num}
              className="flex flex-col gap-4 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 hover:border-blue-200 dark:hover:border-blue-700 hover:shadow-lg transition-all duration-300 group bg-white dark:bg-gray-800">
              <div className="flex items-center gap-3">
                <span className="text-4xl font-black text-blue-100 dark:text-blue-900 group-hover:text-blue-200 transition select-none">{num}</span>
                <div className="h-12 w-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 flex items-center justify-center group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50 transition">
                  <Icon size={22} className="text-blue-700 dark:text-blue-400" />
                </div>
              </div>
              <div>
                <h3 className="font-bold text-gray-800 dark:text-gray-100 text-[15px] mb-2">{title}</h3>
                <p className="text-[13px] text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══ ABOUT ═════════════════════════════════════════════════ */}
      <section id="about" className="py-20 bg-slate-50 dark:bg-gray-800">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="grid lg:grid-cols-2 gap-14 items-center">

            <div className="relative">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden relative shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=900&q=80"
                  alt="Growth School Campus"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="text-xl font-black text-white">Growth School</p>
                  <p className="text-sm text-blue-200 mt-1 font-medium">Est. 1995 · CBSE Affiliated</p>
                </div>
                <div className="absolute top-5 right-5 rounded-2xl px-4 py-3 bg-white dark:bg-gray-700 shadow-lg text-center">
                  <p className="text-xl font-black text-blue-700 dark:text-blue-400">12</p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold">State Titles</p>
                </div>
                <div className="absolute bottom-20 left-5 rounded-2xl px-4 py-3 bg-white dark:bg-gray-700 shadow-lg text-center">
                  <p className="text-xl font-black text-blue-700 dark:text-blue-400">5K+</p>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold">Alumni</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-4">
                {[
                  { v: "98%",   l: "Pass Rate",    g: "from-blue-500 to-indigo-600"  },
                  { v: "150+",  l: "Scholarships", g: "from-amber-500 to-orange-500" },
                  { v: "28yrs", l: "Experience",   g: "from-teal-500 to-cyan-600"    },
                ].map(({ v, l, g }) => (
                  <div key={l} className={`rounded-2xl p-4 text-center text-white bg-gradient-to-br ${g} shadow-md`}>
                    <p className="text-xl font-black">{v}</p>
                    <p className="text-[11px] mt-0.5 font-semibold opacity-90">{l}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[11px] font-black tracking-[.2em] uppercase text-blue-600">About Our School</span>
              <h2 className="mt-3 text-3xl lg:text-[42px] font-black text-gray-800 dark:text-gray-100 leading-snug">
                Our <span className="text-blue-700 dark:text-blue-400">Education System</span><br />
                Inspires <span className="text-amber-500">You More.</span>
              </h2>
              <p className="mt-5 text-gray-500 dark:text-gray-400 text-[15px] leading-relaxed">
                Nearly three decades of academic excellence. We blend time-tested values with cutting-edge technology to create an environment where every student thrives.
              </p>
              <div className="mt-6 space-y-4">
                {ABOUT_ITEMS.map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex gap-4 p-5 rounded-2xl bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600 hover:border-blue-100 dark:hover:border-blue-700 hover:shadow-sm transition-all">
                    <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon size={20} className="text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[14px]">{title}</h4>
                      <p className="text-[13px] text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a href="#courses"
                  className="flex items-center gap-2 px-6 py-3 rounded-full text-[13px] font-bold text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-md">
                  Explore More <ArrowRight size={14} />
                </a>
                <a href="#contact"
                  className="flex items-center gap-2 text-[13px] font-semibold text-gray-500 dark:text-gray-400 hover:text-blue-700 dark:hover:text-blue-400 transition">
                  <Phone size={14} className="text-blue-600" /> +91 123 456 7890
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ STATS COUNTER ════════════════════════════════════════ */}
      <section ref={statsRef} className="py-16 bg-blue-700">
        <div className="mx-auto max-w-5xl px-5 lg:px-10 grid grid-cols-2 md:grid-cols-4 gap-10">
          {STATS.map(stat => <StatItem key={stat.label} {...stat} started={statsOn} />)}
        </div>
      </section>

      {/* ══ COURSES ═══════════════════════════════════════════════ */}
      <section id="courses" className="py-20 bg-white dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-[11px] font-black tracking-[.2em] uppercase text-blue-600">Our Courses</span>
              <h2 className="mt-2 text-3xl lg:text-4xl font-black text-gray-800 dark:text-gray-100">Let's Check Our Courses</h2>
              <p className="mt-2 text-gray-500 dark:text-gray-400 text-[14px] max-w-lg">
                Explore our wide range of courses designed to inspire curiosity and build real-world skills across every discipline.
              </p>
            </div>
            <a href="#admissions"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[13px] font-bold text-blue-700 dark:text-blue-400 border-2 border-blue-600 dark:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all flex-shrink-0">
              View All <ArrowRight size={14} />
            </a>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_COURSES.map(({ id, title, category, rating, reviews, img, tag }) => (
              <div key={id}
                className="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300 group bg-white dark:bg-gray-800 cursor-pointer">
                <div className="h-44 overflow-hidden relative">
                  <img src={img} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-blue-600 text-white text-[11px] font-bold shadow">
                    {category}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-[15px] font-bold text-gray-800 dark:text-gray-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition mb-3">{title}</h3>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} size={12} className={i <= rating ? "fill-amber-400 text-amber-400" : "fill-gray-200 dark:fill-gray-600 text-gray-200 dark:text-gray-600"} />
                      ))}
                      <span className="text-[11px] text-gray-400 dark:text-gray-500 ml-1">({reviews})</span>
                    </div>
                    <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-full">
                      {tag}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TEACHERS ══════════════════════════════════════════════ */}
      <section id="teachers" className="py-20 bg-slate-50 dark:bg-gray-800">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="text-center mb-12">
            <span className="text-[11px] font-black tracking-[.2em] uppercase text-blue-600">Our Faculty</span>
            <h2 className="mt-2 text-3xl lg:text-4xl font-black text-gray-800 dark:text-gray-100">Browse Our Instructors</h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400 text-[15px] max-w-xl mx-auto">
              Meet our dedicated educators who bring years of expertise and passion to inspire every student every day.
            </p>
          </div>

          {teachersLoading && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1,2,3,4].map(i => (
                <div key={i} className="rounded-2xl bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600 overflow-hidden animate-pulse">
                  <div className="h-32 bg-gray-100 dark:bg-gray-600" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-gray-100 dark:bg-gray-600 rounded-full w-3/4" />
                    <div className="h-3 bg-gray-100 dark:bg-gray-600 rounded-full w-1/2" />
                    <div className="h-3 bg-gray-100 dark:bg-gray-600 rounded-full w-full" />
                    <div className="h-3 bg-gray-100 dark:bg-gray-600 rounded-full w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {!teachersLoading && teachers.length === 0 && (
            <div className="text-center py-16">
              <div className="h-20 w-20 rounded-2xl bg-blue-50 dark:bg-gray-700 flex items-center justify-center mx-auto mb-4">
                <School size={36} className="text-blue-300 dark:text-gray-500" />
              </div>
              <p className="text-gray-400 dark:text-gray-500 text-[15px]">Teacher profiles will appear here once registered.</p>
            </div>
          )}

          {!teachersLoading && teachers.length > 0 && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {teachers.slice(0, 8).map((teacher, idx) => {
                const grad  = GRAD_POOL[idx % GRAD_POOL.length];
                const quote = TEACHER_QUOTES[idx % TEACHER_QUOTES.length];
                return (
                  <div key={teacher._id}
                    className="bg-white dark:bg-gray-700 rounded-2xl border border-gray-100 dark:border-gray-600 overflow-hidden hover:shadow-xl transition-all duration-300 group text-center">
                    <div className={`h-28 bg-gradient-to-br ${grad} flex items-center justify-center relative`}>
                      {teacher.profileImage ? (
                        <img
                          src={teacher.profileImage}
                          alt={teacher.name}
                          className="h-[80px] w-[80px] rounded-2xl object-cover border-2 border-white/60 shadow-lg"
                        />
                      ) : (
                        <div className="h-[72px] w-[72px] rounded-2xl bg-white/25 border-2 border-white/40 flex items-center justify-center">
                          <span className="text-2xl font-black text-white">{teacher.initials}</span>
                        </div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-gray-800 dark:text-gray-100 text-[15px] truncate group-hover:text-blue-700 dark:group-hover:text-blue-400 transition">
                        {teacher.name}
                      </h3>
                      <p className="text-[12px] text-blue-600 dark:text-blue-400 font-semibold mt-0.5">
                        {teacher.department ? `${teacher.department} Dept.` : "Faculty"}
                        {teacher.joinYear ? ` · Since ${teacher.joinYear}` : ""}
                      </p>
                      <div className="flex justify-center gap-0.5 mt-3 mb-3">
                        {[1,2,3,4,5].map(i => <Star key={i} size={12} className="fill-amber-400 text-amber-400" />)}
                      </div>
                      <p className="text-[12px] text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-3 italic">"{quote}"</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ══ FAQ ═══════════════════════════════════════════════════ */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="mx-auto max-w-4xl px-5 lg:px-10">
          <div className="text-center mb-12">
            <span className="text-[11px] font-black tracking-[.2em] uppercase text-blue-600">FAQ</span>
            <h2 className="mt-2 text-3xl lg:text-4xl font-black text-gray-800 dark:text-gray-100">General Frequently Asked Questions</h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400 text-[15px]">Find answers to the most common questions from parents and students.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map(({ q, a }, i) => (
              <div key={i} className="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-800 hover:border-blue-100 dark:hover:border-blue-700 transition-colors">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left gap-4 hover:bg-slate-50 dark:hover:bg-gray-700 transition-colors">
                  <span className="font-semibold text-gray-800 dark:text-gray-100 text-[14px] leading-snug">{q}</span>
                  <div className={`h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                    openFaq === i ? "bg-blue-600" : "bg-gray-100 dark:bg-gray-700"
                  }`}>
                    {openFaq === i
                      ? <Minus size={14} className="text-white" />
                      : <Plus  size={14} className="text-gray-500 dark:text-gray-400" />}
                  </div>
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-5 pt-4 text-[14px] text-gray-500 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-700">
                    {a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TESTIMONIALS ═════════════════════════════════════════ */}
      <section className="py-20 bg-blue-700">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="text-center mb-12">
            <span className="text-[11px] font-black tracking-[.2em] uppercase text-blue-300">Testimonials</span>
            <h2 className="mt-2 text-3xl lg:text-4xl font-black text-white">What Our Students Say</h2>
            <p className="mt-3 text-blue-200 text-[15px] max-w-xl mx-auto">
              Hear from students and parents who have experienced the Growth School difference.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, role, text }) => {
              const initials = name.split(" ").map(n => n[0]).join("");
              return (
                <div key={name} className="bg-white/10 border border-white/15 rounded-2xl p-6 hover:bg-white/15 transition-all">
                  <div className="flex gap-0.5 mb-4">
                    {[1,2,3,4,5].map(i => <Star key={i} size={13} className="fill-amber-400 text-amber-400" />)}
                  </div>
                  <p className="text-[14px] text-blue-50 leading-relaxed mb-5">"{text}"</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                    <div className="h-11 w-11 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center text-[13px] font-black text-white">
                      {initials}
                    </div>
                    <div>
                      <p className="font-bold text-white text-[14px]">{name}</p>
                      <p className="text-[12px] text-blue-300">{role}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══ BLOG / NEWS ═══════════════════════════════════════════ */}
      <section id="blog" className="py-20 bg-slate-50 dark:bg-gray-800">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-[11px] font-black tracking-[.2em] uppercase text-blue-600">News & Blog</span>
              <h2 className="mt-2 text-3xl lg:text-4xl font-black text-gray-800 dark:text-gray-100">Latest News & Blog</h2>
              <p className="mt-2 text-gray-500 dark:text-gray-400 text-[14px]">Stay updated with the latest news, events and announcements from Growth School.</p>
            </div>
            <a href="#"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-[13px] font-bold text-blue-700 dark:text-blue-400 border-2 border-blue-600 dark:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-all flex-shrink-0">
              All Posts <ArrowRight size={14} />
            </a>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {BLOGS.map(({ id, cat, date, title, desc, img }) => (
              <div key={id}
                className="bg-white dark:bg-gray-700 rounded-2xl border border-gray-100 dark:border-gray-600 overflow-hidden hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col">
                <div className="h-48 overflow-hidden relative shrink-0">
                  <img src={img} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-4 left-4">
                    <span className="text-[11px] font-bold text-white bg-blue-600 px-2.5 py-1 rounded-full uppercase tracking-wide shadow">{cat}</span>
                  </div>
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-2">{date}</p>
                  <h3 className="font-bold text-gray-800 dark:text-gray-100 text-[15px] leading-snug group-hover:text-blue-700 dark:group-hover:text-blue-400 transition mb-2">{title}</h3>
                  <p className="text-[13px] text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2 flex-1">{desc}</p>
                  <div className="mt-4 flex items-center gap-1.5 text-[13px] font-semibold text-blue-600 group-hover:gap-2.5 transition-all">
                    Read More <ArrowRight size={13} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ ADMISSIONS CTA ════════════════════════════════════════ */}
      <section id="admissions" className="py-20 bg-white dark:bg-gray-900">
        <div className="mx-auto max-w-6xl px-5 lg:px-10">
          {/* Section header */}
          <div className="text-center mb-12">
            <span className="text-[11px] font-black tracking-[.2em] uppercase text-blue-600">Admissions Open</span>
            <h2 className="mt-2 text-3xl lg:text-4xl font-black text-gray-800 dark:text-gray-100">
              Begin Your Journey <span className="text-blue-700 dark:text-blue-400">With Us</span>
            </h2>
            <p className="mt-3 text-gray-500 dark:text-gray-400 text-[15px] max-w-xl mx-auto">
              Applications for Academic Year 2025–26 are now open. Join our growing family of learners and achievers.
            </p>
          </div>

          {/* Main card */}
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-700">
            <div className="grid lg:grid-cols-5">

              {/* Left: photo */}
              <div className="lg:col-span-2 relative min-h-[260px] lg:min-h-0">
                <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-blue-900/90 via-blue-900/50 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 p-8">
                  <div className="grid grid-cols-2 gap-3 max-w-[200px]">
                    {[["5,000+","Students"],["98%","Pass Rate"],["150+","Scholarships"],["28yrs","Experience"]].map(([v, l]) => (
                      <div key={l} className="rounded-2xl bg-white/15 border border-white/25 px-3 py-2.5 text-center backdrop-blur-sm">
                        <p className="text-lg font-black text-white">{v}</p>
                        <p className="text-[10px] text-blue-200 font-semibold mt-0.5">{l}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: content */}
              <div className="lg:col-span-3 bg-blue-700 p-8 lg:p-12">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 border border-white/20 mb-6">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                  <span className="text-[11px] font-bold text-white">Now Accepting Applications</span>
                </div>

                <h3 className="text-2xl lg:text-3xl font-black text-white leading-snug mb-4">
                  Ready to Join<br />
                  <span className="text-amber-400">Our School Family?</span>
                </h3>

                <div className="grid sm:grid-cols-2 gap-2.5 mb-8">
                  {[
                    ["Nursery to Class 12", CheckCircle2],
                    ["Merit-based Scholarships", Trophy],
                    ["Online Application Process", BookOpen],
                    ["Free Counselling Session", Users],
                    ["Digital Parent Portal", Star],
                    ["CBSE Affiliated", GraduationCap],
                  ].map(([text, Icon]) => (
                    <div key={text} className="flex items-center gap-2.5">
                      <Icon size={15} className="text-amber-400 shrink-0" />
                      <span className="text-[13px] text-blue-100">{text}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/register?role=student"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm shadow-lg transition-all duration-300 hover:from-blue-700 hover:to-indigo-700 hover:shadow-2xl hover:-translate-y-1"
                  >
                    Apply Now
                    <ArrowRight size={16} />
                  </Link>
                  <a href="#contact"
                    className="flex items-center gap-2 px-7 py-3.5 rounded-full text-[14px] font-bold text-white border-2 border-white/30 hover:bg-white/10 transition-all">
                    Contact Us
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Process steps */}
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: "01", title: "Fill Application", desc: "Complete the online form with student details and class preference." },
              { step: "02", title: "Document Upload", desc: "Submit required documents — certificates, ID and photos." },
              { step: "03", title: "Counselling", desc: "Meet our admissions team for a free guidance session." },
              { step: "04", title: "Confirmation", desc: "Receive your admission confirmation and start date." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="relative p-5 rounded-2xl border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-200 dark:hover:border-blue-700 hover:shadow-md transition-all">
                <span className="text-4xl font-black text-blue-100 dark:text-blue-900 select-none absolute top-4 right-5">{step}</span>
                <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-3">
                  <CheckCircle2 size={20} className="text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[14px] mb-1">{title}</h4>
                <p className="text-[12px] text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FOOTER ════════════════════════════════════════════════ */}
      <footer id="contact" className="bg-gray-900 pt-16 pb-8">
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-gray-800">
            <div>
              <div className="flex items-center gap-2.5 mb-5">
                <div className="h-11 w-11 rounded-xl bg-blue-600 flex items-center justify-center">
                  <GraduationCap size={22} className="text-white" />
                </div>
                <div className="leading-none">
                  <p className="font-black text-white text-[17px]">Growth School</p>
                  <p className="text-[9px] text-gray-500 uppercase tracking-widest mt-0.5">School Management</p>
                </div>
              </div>
              <p className="text-[13px] text-gray-500 leading-relaxed mb-5">
                Empowering schools with smart digital tools since 1995. Excellence in education, every single day.
              </p>
              <div className="flex gap-2">
                {[["𝕏","X"],["in","LinkedIn"],["f","Facebook"],["▶","YouTube"]].map(([s]) => (
                  <button key={s}
                    className="h-9 w-9 rounded-lg flex items-center justify-center text-[11px] font-bold text-gray-500 hover:text-white hover:bg-blue-600 transition border border-gray-700">
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-[13px] font-bold text-white mb-5 tracking-wide">Quick Links</h4>
              <ul className="space-y-3">
                {[["Home","#home"],["Courses","#courses"],["About","#about"],["Admissions","#admissions"],["Blog","#blog"]].map(([l,h]) => (
                  <li key={l}>
                    <a href={h} className="text-[13px] text-gray-500 hover:text-blue-400 transition flex items-center gap-2 group">
                      <span className="h-0.5 w-0 group-hover:w-3 bg-blue-500 transition-all duration-200 rounded-full" />{l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-[13px] font-bold text-white mb-5 tracking-wide">Portals</h4>
              <ul className="space-y-3">
                {[
                  ["Admin Portal",   "/admin/login"         ],
                  ["Teacher Portal", "/login?role=teacher"  ],
                  ["Student Portal", "/login?role=student"  ],
                  ["Parent Portal",  "/login?role=parent"   ],
                  ["New Admission",  "/register?role=student"],
                ].map(([l, to]) => (
                  <li key={l}>
                    <Link to={to} className="text-[13px] text-gray-500 hover:text-blue-400 transition flex items-center gap-2 group">
                      <span className="h-0.5 w-0 group-hover:w-3 bg-blue-500 transition-all duration-200 rounded-full" />{l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-[13px] font-bold text-white mb-5 tracking-wide">Contact Us</h4>
              <ul className="space-y-4">
                {[
                  [MapPin,        "123 School Road, Education City – 400001"],
                  [Phone,         "+91 98765 43210"                         ],
                  [Mail,          "info@eduadmin.school"                    ],
                  [MessageSquare, "Mon – Sat · 8 AM to 5 PM"               ],
                ].map(([Icon, text], i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="h-7 w-7 rounded-lg bg-blue-600/20 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon size={13} className="text-blue-400" />
                    </div>
                    <span className="text-[13px] text-gray-500 leading-relaxed">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[12px] text-gray-600">
              © {new Date().getFullYear()} Growth School Management System. All rights reserved.
            </p>
            <div className="flex gap-5">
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
