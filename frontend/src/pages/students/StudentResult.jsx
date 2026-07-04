import { useEffect, useState } from "react";
import { FileBarChart } from "lucide-react";
import toast from "react-hot-toast";
import { getMyResults } from "../../api/studentApi";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";

const gradeColor = (grade) => {
  if (!grade) return "text-[var(--muted)]";
  if (["A+", "A"].includes(grade)) return "text-emerald-400";
  if (grade === "B") return "text-indigo-400";
  if (grade === "C") return "text-yellow-400";
  return "text-red-400";
};

const StudentResult = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyResults()
      .then((res) => setResults(res.data?.data || []))
      .catch((err) => toast.error(err.response?.data?.message || "Results not loaded"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <PageShell title="My Results" subtitle="Exam marks and grade records.">
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        {results.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-[var(--muted)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="py-3 font-medium">Exam</th>
                  <th className="py-3 font-medium">Subject</th>
                  <th className="py-3 font-medium">Marks</th>
                  <th className="py-3 font-medium">Percentage</th>
                  <th className="py-3 font-medium">Grade</th>
                  <th className="py-3 font-medium">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r._id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-4 font-medium">{r.exam?.name || "—"}</td>
                    <td className="py-4 text-[var(--muted)]">{r.exam?.subject?.name || "—"}</td>
                    <td className="py-4">{r.marksObtained ?? "—"}</td>
                    <td className="py-4">{r.percentage != null ? `${r.percentage}%` : "—"}</td>
                    <td className={`py-4 font-bold ${gradeColor(r.grade)}`}>{r.grade || "—"}</td>
                    <td className="py-4 text-[var(--muted)]">{r.remarks || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <FileBarChart size={40} className="text-[var(--muted)]" />
            <p className="text-sm text-[var(--muted)]">No results published yet.</p>
          </div>
        )}
      </div>
    </PageShell>
  );
};

export default StudentResult;
