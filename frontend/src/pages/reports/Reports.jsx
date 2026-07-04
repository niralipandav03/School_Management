import { useEffect, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import toast from "react-hot-toast";
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getAttendanceReport, getFeeReport, getStudentReports } from "../../api/reportApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const downloadCsv = (filename, rows) => {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

function Reports() {
  const [studentReports, setStudentReports] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [feeReport, setFeeReport] = useState(null);
  const [active, setActive] = useState("students");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([getStudentReports(), getAttendanceReport(), getFeeReport()])
      .then(([studResult, attResult, feeResult]) => {
        if (studResult.status === "fulfilled") setStudentReports(studResult.value.data || []);
        else toast.error("Student reports not loaded");
        if (attResult.status === "fulfilled") setAttendance(attResult.value.data || []);
        else toast.error("Attendance report not loaded");
        if (feeResult.status === "fulfilled") setFeeReport(feeResult.value.data || null);
        else toast.error("Fee report not loaded");
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredStudents = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return studentReports;
    return studentReports.filter((r) =>
      [r.name, r.student?.rollNumber, r.course].some((v) => String(v || "").toLowerCase().includes(term))
    );
  }, [studentReports, search]);

  /* ── Pass/Fail chart from student results ─── */
  const passFailData = useMemo(() => {
    let pass = 0; let fail = 0;
    studentReports.forEach((r) => {
      (r.academics?.results || []).forEach((result) => {
        if ((result.percentage || 0) >= 40) pass++; else fail++;
      });
    });
    return [
      { name: "Pass", value: pass, color: "#22c55e" },
      { name: "Fail", value: fail, color: "#ef4444" },
    ];
  }, [studentReports]);

  /* ── Attendance per student (bar chart, top 10) ─── */
  const studentAttendanceBar = useMemo(() => {
    return studentReports
      .slice(0, 10)
      .map((r) => ({ name: (r.name || "?").split(" ")[0], attendance: r.attendanceDetails?.percentage || 0 }));
  }, [studentReports]);

  /* ── Fee summary ─── */
  const feeSummary = feeReport?.summary || { collected: 0, pending: 0, expected: 0 };
  const feeChart = [
    { name: "Collected", value: feeSummary.collected || 0, color: "#22c55e" },
    { name: "Pending", value: feeSummary.pending || 0, color: "#f59e0b" },
  ];

  /* ── Attendance status breakdown ─── */
  const attendanceStatus = useMemo(() => {
    const map = {};
    attendance.forEach((rec) => {
      map[rec.status] = (map[rec.status] || 0) + 1;
    });
    const colors = { present: "#22c55e", absent: "#ef4444", late: "#f59e0b", excused: "#6366f1" };
    return Object.entries(map).map(([status, count]) => ({ status, count, color: colors[status] || "#94a3b8" }));
  }, [attendance]);

  const exportActive = () => {
    if (active === "students") {
      downloadCsv("student-reports.csv", [
        ["Name", "Roll No", "Attendance %", "Fees Pending", "Exams Taken"],
        ...filteredStudents.map((r) => [r.name, r.student?.rollNumber, r.attendanceDetails?.percentage, r.fees?.pending, r.academics?.examsTaken]),
      ]);
    } else if (active === "attendance") {
      downloadCsv("attendance-report.csv", [
        ["Student", "Roll No", "Date", "Status", "Section"],
        ...attendance.map((rec) => [rec.student?.user?.name, rec.student?.rollNumber, rec.date ? new Date(rec.date).toLocaleDateString("en-IN") : "", rec.status, rec.section]),
      ]);
    } else {
      downloadCsv("fee-report.csv", [
        ["Expected", "Collected", "Pending"],
        [feeSummary.expected, feeSummary.collected, feeSummary.pending],
      ]);
    }
  };

  if (loading) return <Loader />;

  return (
    <PageShell
      title="Reports"
      subtitle="Student results, attendance, and fee analytics."
      actions={
        <button onClick={exportActive} className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white hover:bg-indigo-400">
          <Download size={18} /> Export CSV
        </button>
      }
    >
      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[["students", "Students"], ["attendance", "Attendance"], ["fees", "Fees"]].map(([key, label]) => (
          <button key={key} type="button" onClick={() => setActive(key)}
            className={`h-10 rounded-lg px-4 text-sm font-semibold ${active === key ? "bg-indigo-500 text-white" : "border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* ── Students tab ─── */}
      {active === "students" && (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Pass / Fail Pie */}
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="mb-4 text-lg font-semibold">Results — Pass / Fail</h2>
              {passFailData[0].value + passFailData[1].value > 0 ? (
                <>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={passFailData} dataKey="value" nameKey="name" innerRadius={56} outerRadius={88}>
                          {passFailData.map((d) => <Cell key={d.name} fill={d.color} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 flex justify-center gap-6 text-sm">
                    {passFailData.map((d) => (
                      <span key={d.name} className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full" style={{ background: d.color }} />
                        {d.name}: <strong>{d.value}</strong>
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <p className="mt-8 text-center text-sm text-[var(--muted)]">No result records yet.</p>
              )}
            </div>

            {/* Attendance per student bar */}
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
              <h2 className="mb-4 text-lg font-semibold">Attendance % (Top 10 Students)</h2>
              {studentAttendanceBar.length > 0 ? (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={studentAttendanceBar} margin={{ left: -20 }}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} domain={[0, 100]} unit="%" />
                      <Tooltip formatter={(v) => `${v}%`} />
                      <Bar dataKey="attendance" radius={[6, 6, 0, 0]}>
                        {studentAttendanceBar.map((entry, idx) => (
                          <Cell key={idx} fill={entry.attendance >= 75 ? "#22c55e" : entry.attendance >= 50 ? "#f59e0b" : "#ef4444"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="mt-8 text-center text-sm text-[var(--muted)]">No attendance data.</p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <label className="mb-5 flex max-w-md items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3">
              <Search size={18} className="text-[var(--muted)]" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} className="h-11 w-full bg-transparent text-sm outline-none" placeholder="Search student reports" />
            </label>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="text-[var(--muted)]">
                  <tr className="border-b border-[var(--border)]">
                    <th className="py-3 font-medium">Name</th>
                    <th className="py-3 font-medium">Roll No</th>
                    <th className="py-3 font-medium">Attendance</th>
                    <th className="py-3 font-medium">Fees Pending</th>
                    <th className="py-3 font-medium">Exams</th>
                    <th className="py-3 font-medium">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((r) => {
                    const totalResults = r.academics?.results?.length || 0;
                    const passCount = (r.academics?.results || []).filter((res) => (res.percentage || 0) >= 40).length;
                    const resultLabel = totalResults === 0 ? "—" : passCount === totalResults ? "All Pass" : passCount === 0 ? "All Fail" : `${passCount}/${totalResults} Pass`;
                    const resultColor = totalResults === 0 ? "text-[var(--muted)]" : passCount === totalResults ? "text-emerald-400" : passCount === 0 ? "text-red-400" : "text-yellow-400";
                    return (
                      <tr key={r.student?._id} className="border-b border-[var(--border)] last:border-0">
                        <td className="py-4 font-medium">{r.name || "Student"}</td>
                        <td className="py-4 text-[var(--muted)]">{r.student?.rollNumber}</td>
                        <td className="py-4">
                          <span className={`font-semibold ${(r.attendanceDetails?.percentage || 0) >= 75 ? "text-emerald-400" : (r.attendanceDetails?.percentage || 0) >= 50 ? "text-yellow-400" : "text-red-400"}`}>
                            {r.attendanceDetails?.percentage || 0}%
                          </span>
                        </td>
                        <td className="py-4 text-[var(--muted)]">{r.fees?.pending || 0}</td>
                        <td className="py-4 text-[var(--muted)]">{r.academics?.examsTaken || 0}</td>
                        <td className={`py-4 font-medium ${resultColor}`}>{resultLabel}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!filteredStudents.length && <p className="py-8 text-center text-sm text-[var(--muted)]">No data found.</p>}
            </div>
          </div>
        </>
      )}

      {/* ── Attendance tab ─── */}
      {active === "attendance" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {attendanceStatus.map((item) => (
              <div key={item.status} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
                <p className="text-sm capitalize text-[var(--muted)]">{item.status}</p>
                <h2 className="mt-3 text-3xl font-bold" style={{ color: item.color }}>{item.count}</h2>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="mb-4 text-lg font-semibold">Status Breakdown</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceStatus}>
                  <XAxis dataKey="status" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {attendanceStatus.map((item, idx) => <Cell key={idx} fill={item.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="text-sm text-[var(--muted)]">Total records: <strong>{attendance.length}</strong></p>
          </div>
        </>
      )}

      {/* ── Fees tab ─── */}
      {active === "fees" && (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {[["Expected", feeSummary.expected], ["Collected", feeSummary.collected], ["Pending", feeSummary.pending]].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
                <p className="text-sm text-[var(--muted)]">{label}</p>
                <h2 className="mt-3 text-3xl font-bold">₹{(value || 0).toLocaleString("en-IN")}</h2>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="mb-4 text-lg font-semibold">Fee Collection Chart</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={feeChart} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110}>
                    {feeChart.map((item) => <Cell key={item.name} fill={item.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `₹${v.toLocaleString("en-IN")}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex justify-center gap-8 text-sm">
              {feeChart.map((d) => (
                <span key={d.name} className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ background: d.color }} />
                  {d.name}: <strong>₹{(d.value || 0).toLocaleString("en-IN")}</strong>
                </span>
              ))}
            </div>
          </div>
        </>
      )}
    </PageShell>
  );
}

export default Reports;
