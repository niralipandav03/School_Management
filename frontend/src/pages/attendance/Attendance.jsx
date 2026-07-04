import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ChevronRight, Search, Users } from "lucide-react";
import toast from "react-hot-toast";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { getAttendanceStats, getDailyAttendance } from "../../api/attendanceApi";
import { getMyAttendance } from "../../api/studentApi";
import { getClasses, getTeacherClassStudents, markTeacherAttendance } from "../../api/teacherPanelApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";
import { useAuth } from "../../context/AuthContext";

const today = new Date().toISOString().slice(0, 10);
const STATUS_CYCLE = ["present", "absent", "late"];
const S_BTN = { present: "bg-emerald-500 text-white", absent: "bg-red-500 text-white", late: "bg-yellow-500 text-black" };
const S_BADGE = { present: "bg-emerald-500/15 text-emerald-400", absent: "bg-red-500/15 text-red-400", late: "bg-yellow-500/15 text-yellow-400" };

/* ══════════════════════════════════════════════════════════════════
   STUDENT VIEW
══════════════════════════════════════════════════════════════════ */
function StudentAttendanceView() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [month,   setMonth]   = useState(new Date().getMonth() + 1);
  const year = new Date().getFullYear();

  useEffect(() => {
    setLoading(true);
    getMyAttendance({ month, year })
      .then((r) => setData(r.data?.data || null))
      .catch(() => toast.error("Attendance not loaded"))
      .finally(() => setLoading(false));
  }, [month]);

  if (loading) return <Loader />;
  const records = data?.records || [];
  const stats   = data?.stats   || {};
  const pieData = [
    { name:"Present", value: stats.present || 0, color:"#22c55e" },
    { name:"Absent",  value: stats.absent  || 0, color:"#ef4444" },
  ];

  return (
    <PageShell title="My Attendance" subtitle="Your personal attendance records by month.">
      <div className="grid gap-4 sm:grid-cols-3">
        {[["Total Days", stats.total||0,"text-[var(--text)]"],["Present", stats.present||0,"text-emerald-400"],["Attendance %",`${stats.percentage||0}%`,stats.percentage>=75?"text-emerald-400":"text-red-400"]].map(([l,v,c])=>(
          <div key={l} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--muted)]">{l}</p>
            <p className={`mt-3 text-3xl font-black ${c}`}>{v}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold text-[var(--text)]">Monthly Overview</h2>
          <select value={month} onChange={(e)=>setMonth(Number(e.target.value))}
            className="h-9 rounded-xl border border-[var(--border)] bg-[var(--field)] px-3 text-sm text-[var(--text)] outline-none">
            {Array.from({length:12},(_,i)=>(
              <option key={i+1} value={i+1}>{new Date(2000,i).toLocaleString("en-IN",{month:"long"})}</option>
            ))}
          </select>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
              {pieData.map(i=><Cell key={i.name} fill={i.color}/>)}
            </Pie><Tooltip/></PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border)]"><h2 className="font-bold text-[var(--text)]">Attendance Log</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--field)]">
              <tr>{["Date","Status","Remarks"].map(h=>(
                <th key={h} className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {records.map(r=>(
                <tr key={r._id} className="hover:bg-[var(--field)]/50">
                  <td className="px-5 py-3 font-medium text-[var(--text)]">{new Date(r.date).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</td>
                  <td className="px-5 py-3"><span className={`rounded-lg px-2.5 py-1 text-xs font-bold capitalize ${S_BADGE[r.status]||"bg-gray-500/15 text-gray-400"}`}>{r.status}</span></td>
                  <td className="px-5 py-3 text-[var(--muted)]">{r.remarks||"—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!records.length && <p className="py-10 text-center text-sm text-[var(--muted)]">No records for this month.</p>}
        </div>
      </div>
    </PageShell>
  );
}

/* ══════════════════════════════════════════════════════════════════
   TEACHER VIEW — Class 1-12 tabs + Section A-D tabs
══════════════════════════════════════════════════════════════════ */
function TeacherAttendanceView() {
  const [classes,   setClasses]   = useState([]);
  const [selClass,  setSelClass]  = useState(null);   // full class object
  const [selSec,    setSelSec]    = useState("");      // section name or "" = all
  const [date,      setDate]      = useState(today);
  const [students,  setStudents]  = useState([]);
  const [statuses,  setStatuses]  = useState({});
  const [loading,   setLoading]   = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [loaded,    setLoaded]    = useState(false);

  useEffect(() => {
    getClasses().then(r => setClasses(r.data || [])).catch(()=>{});
  }, []);

  const sections = selClass?.sections || [];

  const loadStudents = async (cls, sec) => {
    if (!cls) { toast.error("Select a class first"); return; }
    setLoading(true); setLoaded(false); setStudents([]);
    try {
      const params = { classId: cls._id };
      if (sec) params.section = sec;
      const res = await getTeacherClassStudents(params);
      const list = res.data || [];
      setStudents(list);
      const init = {};
      list.forEach(s => { init[s._id] = "present"; });
      setStatuses(init);
      setLoaded(true);
      if (!list.length) toast.error("No students found for this class/section.");
    } catch(err) {
      toast.error(err.response?.data?.message || "Students not loaded");
    } finally { setLoading(false); }
  };

  const selectClass = (cls) => {
    setSelClass(cls); setSelSec(""); setStudents([]); setLoaded(false);
  };

  const selectSection = (sec) => {
    setSelSec(sec); setStudents([]); setLoaded(false);
  };

  const toggle = (id) => setStatuses(cur => {
    const idx = STATUS_CYCLE.indexOf(cur[id]||"present");
    return { ...cur, [id]: STATUS_CYCLE[(idx+1)%STATUS_CYCLE.length] };
  });

  const markAll = (status) => {
    const next = {};
    students.forEach(s => { next[s._id] = status; });
    setStatuses(next);
  };

  const handleSave = async () => {
    if (!students.length) return toast.error("Load students first");
    setSaving(true);
    try {
      const records = students.map(s => ({ studentId: s._id, status: statuses[s._id]||"present" }));
      await markTeacherAttendance({ classId: selClass._id, section: selSec||undefined, date, records });
      toast.success(`Attendance saved for ${records.length} students`);
    } catch(err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally { setSaving(false); }
  };

  const counts = students.reduce((acc,s) => {
    const st = statuses[s._id]||"present";
    acc[st] = (acc[st]||0)+1;
    return acc;
  }, {});

  return (
    <PageShell title="Mark Attendance" subtitle="Select Standard → Section → Load → Mark → Save.">

      {/* ── Class 1-12 tabs ── */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--muted)] mb-3">Select Standard</p>
        <div className="flex flex-wrap gap-2">
          {classes.map(cls => (
            <button key={cls._id} onClick={() => selectClass(cls)}
              className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                selClass?._id === cls._id
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/25 scale-[1.04]"
                  : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:border-indigo-500/30"
              }`}>
              {cls.name}
            </button>
          ))}
        </div>
      </div>

      {/* ── Section tabs ── */}
      {selClass && sections.length > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--muted)] mb-3">Select Section</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => selectSection("")}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                selSec === ""
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/25"
                  : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:border-emerald-500/30"
              }`}>
              All Sections
            </button>
            {sections.map(sec => (
              <button key={sec._id} onClick={() => selectSection(sec.name)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                  selSec === sec.name
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/25"
                    : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] hover:border-emerald-500/30"
                }`}>
                Section {sec.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Date + Load ── */}
      {selClass && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-40">
              <label className="block text-sm font-medium text-[var(--text)] mb-1.5">Attendance Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--field)] px-3 text-sm text-[var(--text)] outline-none focus:border-indigo-500 transition-colors" />
            </div>
            <button onClick={() => loadStudents(selClass, selSec)} disabled={loading}
              className="flex items-center gap-2 h-11 rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white hover:bg-indigo-500 transition-colors disabled:opacity-60">
              <Users size={16}/>{loading ? "Loading…" : "Load Students"}
            </button>
          </div>
          {selClass && (
            <div className="mt-3 flex items-center gap-2 text-xs text-[var(--muted)]">
              <ChevronRight size={11}/>
              <span className="font-semibold text-[var(--text)]">{selClass.name}</span>
              {selSec && <><span>·</span><span>Section <strong className="text-[var(--text)]">{selSec}</strong></span></>}
              <span>·</span><span>{date}</span>
            </div>
          )}
        </div>
      )}

      {/* ── Counters ── */}
      {students.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          {[["Present", counts.present||0,"text-emerald-400","border-emerald-500/20 bg-emerald-500/8"],
            ["Absent",  counts.absent ||0,"text-red-400",    "border-red-500/20 bg-red-500/8"],
            ["Late",    counts.late   ||0,"text-yellow-400", "border-yellow-500/20 bg-yellow-500/8"]
          ].map(([l,v,cls,bg])=>(
            <div key={l} className={`rounded-2xl border ${bg} p-5 text-center`}>
              <p className="text-sm text-[var(--muted)]">{l}</p>
              <p className={`mt-2 text-4xl font-black ${cls}`}>{v}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── Student roll ── */}
      {students.length > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <p className="font-bold text-[var(--text)]">
                {selClass.name}{selSec ? ` — Section ${selSec}` : " — All Sections"}
              </p>
              <p className="text-xs text-[var(--muted)] mt-0.5">Tap status to cycle: <strong>Present → Absent → Late</strong></p>
            </div>
            <div className="flex gap-2">
              {[["present","emerald"],["absent","red"],["late","yellow"]].map(([s,c])=>(
                <button key={s} onClick={() => markAll(s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize bg-${c}-500/15 text-${c}-400 hover:bg-${c}-500/25 transition-colors`}>
                  All {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {students.map(s => {
              const st = statuses[s._id]||"present";
              return (
                <div key={s._id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-3 gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[var(--text)] truncate">{s.user?.name||"Student"}</p>
                    <p className="text-[11px] text-[var(--muted)] mt-0.5 truncate">
                      {s.rollNumber}{s.section ? ` · Sec ${s.section}` : ""}{s.studentUniqueId ? ` · ${s.studentUniqueId}` : ""}
                    </p>
                  </div>
                  <button onClick={() => toggle(s._id)}
                    className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold capitalize transition-all hover:scale-105 ${S_BTN[st]}`}>
                    {st}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 pt-4 border-t border-[var(--border)]">
            <p className="text-sm text-[var(--muted)]"><strong className="text-[var(--text)]">{students.length}</strong> students loaded</p>
            <button onClick={handleSave} disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-500 transition-colors disabled:opacity-60">
              <CheckCircle2 size={16}/>{saving ? "Saving…" : "Save Attendance"}
            </button>
          </div>
        </div>
      )}

      {/* ── Empty ── */}
      {loaded && !students.length && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-12 text-center">
          <Users size={40} className="mx-auto mb-4 text-[var(--muted)]"/>
          <p className="font-bold text-[var(--text)]">No Students Found</p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {selSec ? `No students in ${selClass?.name} — Section ${selSec}.` : `No students in ${selClass?.name}.`}
          </p>
        </div>
      )}

      {/* prompt to select a class */}
      {!selClass && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-12 text-center">
          <Users size={40} className="mx-auto mb-4 text-[var(--muted)]"/>
          <p className="font-bold text-[var(--text)]">Select a Standard</p>
          <p className="mt-2 text-sm text-[var(--muted)]">Choose a class from the tabs above to start marking attendance.</p>
        </div>
      )}
    </PageShell>
  );
}

/* ══════════════════════════════════════════════════════════════════
   ADMIN VIEW
══════════════════════════════════════════════════════════════════ */
function AdminAttendanceView() {
  const [stats,      setStats]      = useState(null);
  const [records,    setRecords]    = useState([]);
  const [search,     setSearch]     = useState("");
  const [loading,    setLoading]    = useState(true);
  const [dateFilter, setDateFilter] = useState(today);

  const load = async (date) => {
    setLoading(true);
    try {
      const [sRes,dRes] = await Promise.all([getAttendanceStats(), getDailyAttendance({date})]);
      setStats(sRes.data); setRecords(dRes.data||[]);
    } catch { toast.error("Attendance data not loaded"); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(dateFilter); }, []);

  const filtered = useMemo(() => {
    const t = search.toLowerCase().trim();
    if (!t) return records;
    return records.filter(r =>
      [r.student?.user?.name, r.student?.rollNumber, r.student?.studentUniqueId, r.status, r.section].some(
        v => String(v||"").toLowerCase().includes(t)
      )
    );
  }, [records, search]);

  const pieData = [
    { name:"Present", value: stats?.presentToday||0, color:"#22c55e" },
    { name:"Absent",  value: stats?.absentToday ||0, color:"#ef4444" },
    { name:"Other",   value: Math.max((stats?.totalMarked||0)-(stats?.presentToday||0)-(stats?.absentToday||0),0), color:"#f59e0b" },
  ];

  if (loading) return <Loader/>;

  return (
    <PageShell title="Attendance Overview" subtitle="All students' attendance records and daily statistics.">
      <div className="grid gap-4 sm:grid-cols-3">
        {[["Total Marked",stats?.totalMarked||0],["Present Today",stats?.presentToday||0],["Attendance Rate",`${stats?.attendanceRate||0}%`]].map(([l,v])=>(
          <div key={l} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--muted)]">{l}</p>
            <p className="mt-3 text-3xl font-black text-[var(--text)]">{v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.6fr_1.4fr]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="mb-4 font-bold text-[var(--text)]">Today's Split</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={78}>
                {pieData.map(i=><Cell key={i.name} fill={i.color}/>)}
              </Pie><Tooltip/></PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="font-bold text-[var(--text)] flex-1">Attendance Records</h2>
            <input type="date" value={dateFilter} onChange={e=>setDateFilter(e.target.value)}
              className="h-9 rounded-xl border border-[var(--border)] bg-[var(--field)] px-3 text-sm text-[var(--text)] outline-none"/>
            <button onClick={()=>load(dateFilter)} className="h-9 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors">Filter</button>
          </div>
          <label className="mb-3 flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--field)] px-3 focus-within:border-indigo-500 transition-colors">
            <Search size={14} className="text-[var(--muted)]"/>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              className="h-9 w-full bg-transparent text-sm text-[var(--text)] outline-none" placeholder="Search name, roll, section…"/>
          </label>
          <div className="overflow-x-auto max-h-72">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--field)] sticky top-0">
                <tr>{["Student","Roll No","Standard","Section","Status"].map(h=>(
                  <th key={h} className="px-4 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filtered.map(r=>(
                  <tr key={r._id} className="hover:bg-[var(--field)]/50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--text)]">{r.student?.user?.name||"Student"}</p>
                      {r.student?.studentUniqueId && <p className="text-[10px] text-[var(--muted)] font-mono">{r.student.studentUniqueId}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[var(--muted)]">{r.student?.rollNumber||"—"}</td>
                    <td className="px-4 py-3 text-xs text-[var(--muted)]">{r.student?.class?.name||"—"}</td>
                    <td className="px-4 py-3 text-xs text-[var(--muted)]">{r.section||"—"}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-lg px-2.5 py-1 text-xs font-bold capitalize ${S_BADGE[r.status]||"bg-gray-500/15 text-gray-400"}`}>{r.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length && <p className="py-8 text-center text-sm text-[var(--muted)]">No records found.</p>}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

/* ══════════════════════════════════════════════════════════════════
   ROUTER
══════════════════════════════════════════════════════════════════ */
export default function Attendance() {
  const { user } = useAuth();
  if (user?.role === "student") return <StudentAttendanceView/>;
  if (user?.role === "teacher") return <TeacherAttendanceView/>;
  return <AdminAttendanceView/>;
}
