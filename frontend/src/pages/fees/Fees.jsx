import { useEffect, useState } from "react";
import { IndianRupee, Plus, X } from "lucide-react";
import toast from "react-hot-toast";
import { getMyFees, payFeeOnline } from "../../api/studentApi";
import API from "../../api/axios";
import PageShell from "../../components/ui/PageShell";
import Loader from "../../components/ui/Loader";
import { useAuth } from "../../context/AuthContext";

const money = (v) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v || 0);

const statusBadge = (status) => ({
  paid: "bg-emerald-500/15 text-emerald-400",
  partial: "bg-yellow-500/15 text-yellow-400",
  pending: "bg-red-500/15 text-red-400",
  overdue: "bg-red-600/15 text-red-500",
}[status] || "bg-[var(--field)] text-[var(--muted)]");

/* ─── Student view ─────────────────────────────────────────────────── */
function StudentFeesView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);   // fee object being paid
  const [payAmount, setPayAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    getMyFees()
      .then((res) => setData(res.data?.data || null))
      .catch((err) => toast.error(err.response?.data?.message || "Fees not loaded"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handlePay = async () => {
    const amount = Number(payAmount);
    if (!amount || amount <= 0) return toast.error("Enter a valid amount");
    const due = paying.amount - paying.paidAmount;
    if (amount > due) return toast.error(`Amount cannot exceed due amount ${money(due)}`);

    setSubmitting(true);
    try {
      await payFeeOnline({ feeId: paying._id, amount, transactionId: `TXN-${Date.now()}` });
      toast.success("Payment successful!");
      setPaying(null);
      setPayAmount("");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;

  const fees = data?.fees || [];
  const pendingCount = data?.pendingCount || 0;
  const totalDue = data?.totalDue || 0;
  const totalPaid = fees.reduce((s, f) => s + (f.paidAmount || 0), 0);

  return (
    <PageShell title="My Fees" subtitle="Your fee records and payment status.">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Total Records</p>
          <h2 className="mt-3 text-3xl font-bold">{fees.length}</h2>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Paid</p>
          <h2 className="mt-3 text-3xl font-bold text-emerald-400">{money(totalPaid)}</h2>
        </div>
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">Due Amount</p>
          <h2 className="mt-3 text-3xl font-bold text-red-400">{money(totalDue)}</h2>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="text-[var(--muted)]">
              <tr className="border-b border-[var(--border)]">
                <th className="py-3 font-medium">Fee Title</th>
                <th className="py-3 font-medium">Amount</th>
                <th className="py-3 font-medium">Paid</th>
                <th className="py-3 font-medium">Due Date</th>
                <th className="py-3 font-medium">Status</th>
                <th className="py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => (
                <tr key={fee._id} className="border-b border-[var(--border)] last:border-0">
                  <td className="py-4 font-medium">{fee.title}</td>
                  <td className="py-4 text-[var(--muted)]">{money(fee.amount)}</td>
                  <td className="py-4 text-emerald-400">{money(fee.paidAmount)}</td>
                  <td className="py-4 text-[var(--muted)]">
                    {fee.dueDate ? new Date(fee.dueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                  </td>
                  <td className="py-4">
                    <span className={`rounded-md px-2 py-1 text-xs font-semibold capitalize ${statusBadge(fee.status)}`}>
                      {fee.status}
                    </span>
                  </td>
                  <td className="py-4">
                    {fee.status !== "paid" && (
                      <button type="button" onClick={() => { setPaying(fee); setPayAmount(String(fee.amount - fee.paidAmount)); }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg bg-indigo-500 px-3 text-xs font-semibold text-white hover:bg-indigo-400">
                        <IndianRupee size={12} /> Pay Now
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!fees.length && <p className="py-8 text-center text-sm text-[var(--muted)]">No fee records found.</p>}
        </div>
      </div>

      {/* Payment Modal */}
      {paying && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Pay Fee</h2>
              <button onClick={() => setPaying(null)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-[var(--field)]"><X size={18} /></button>
            </div>
            <p className="mb-1 text-sm font-medium">{paying.title}</p>
            <p className="mb-4 text-sm text-[var(--muted)]">Total: {money(paying.amount)} | Due: {money(paying.amount - paying.paidAmount)}</p>
            <label className="block mb-4">
              <span className="mb-2 block text-sm font-medium">Amount to Pay (₹)</span>
              <input type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} min="1" max={paying.amount - paying.paidAmount}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none" />
            </label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setPaying(null)} className="flex-1 h-11 rounded-lg border border-[var(--border)] text-sm">Cancel</button>
              <button type="button" onClick={handlePay} disabled={submitting}
                className="flex-1 h-11 rounded-lg bg-emerald-600 text-sm font-semibold text-white disabled:opacity-60 hover:bg-emerald-500">
                {submitting ? "Processing…" : "Confirm Payment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}

/* ─── Admin view ────────────────────────────────────────────────────── */
function AdminFeesView() {
  const [fees, setFees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [collecting, setCollecting] = useState(null);
  const [collectAmount, setCollectAmount] = useState("");
  const [collectMethod, setCollectMethod] = useState("cash");
  const [form, setForm] = useState({ rollNumber: "", title: "", amount: "", dueDate: "", status: "pending" });
  const [showForm, setShowForm] = useState(false);

  const loadFees = () => {
    setLoading(true);
    API.get("/fees")
      .then((res) => setFees(res.data?.data || []))
      .catch((err) => toast.error(err.response?.data?.message || "Fees not loaded"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadFees(); }, []);

  const filtered = fees.filter((f) => {
    const term = search.toLowerCase().trim();
    if (!term) return true;
    return [f.title, f.student?.user?.name, f.status].some((v) => String(v || "").toLowerCase().includes(term));
  });

  const totalCollected = fees.reduce((s, f) => s + (f.paidAmount || 0), 0);
  const totalPending = fees.filter((f) => f.status !== "paid").reduce((s, f) => s + (f.amount - f.paidAmount), 0);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.rollNumber || !form.title || !form.amount || !form.dueDate) return toast.error("All fields are required");
    setSaving(true);
    try {
      await API.post("/fees", { ...form, amount: Number(form.amount) });
      toast.success("Fee record added — visible in student portal immediately");
      setForm({ rollNumber: "", title: "", amount: "", dueDate: "", status: "pending" });
      setShowForm(false);
      loadFees();
    } catch (err) {
      toast.error(err.response?.data?.message || "Fee not added");
    } finally {
      setSaving(false);
    }
  };

  const handleCollect = async () => {
    const amount = Number(collectAmount);
    if (!amount || amount <= 0) return toast.error("Enter a valid amount");
    setSaving(true);
    try {
      await API.post("/fees/collect", { feeId: collecting._id, amount, paymentMethod: collectMethod });
      toast.success("Payment collected");
      setCollecting(null);
      setCollectAmount("");
      loadFees();
    } catch (err) {
      toast.error(err.response?.data?.message || "Collection failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageShell
      title="Fees"
      subtitle="Manage all student fees — add, collect, and track payments."
      actions={
        <button onClick={() => setShowForm((v) => !v)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white hover:bg-indigo-400">
          <Plus size={18} /> Add Fee
        </button>
      }
    >
      <div className="grid gap-4 md:grid-cols-3">
        {[["Total Records", fees.length, ""], ["Collected", money(totalCollected), "text-emerald-400"], ["Pending", money(totalPending), "text-red-400"]].map(([label, value, cls]) => (
          <div key={label} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <p className="text-sm text-[var(--muted)]">{label}</p>
            <h2 className={`mt-3 text-3xl font-bold ${cls}`}>{value}</h2>
          </div>
        ))}
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="mb-4 text-lg font-semibold">Add Fee Record</h2>
          <p className="mb-4 text-sm text-[var(--muted)]">The fee will automatically appear in the student's portal.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {[["rollNumber", "Student Roll No", "text"], ["title", "Fee Title", "text"], ["amount", "Amount (₹)", "number"], ["dueDate", "Due Date", "date"]].map(([field, label, type]) => (
              <label key={field} className="block">
                <span className="mb-2 block text-sm font-medium">{label}</span>
                <input type={type} value={form[field]} onChange={(e) => setForm((c) => ({ ...c, [field]: e.target.value }))}
                  className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none" required />
              </label>
            ))}
            <label className="block">
              <span className="mb-2 block text-sm font-medium">Status</span>
              <select value={form.status} onChange={(e) => setForm((c) => ({ ...c, status: e.target.value }))}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="overdue">Overdue</option>
              </select>
            </label>
          </div>
          <div className="mt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="h-10 rounded-lg border border-[var(--border)] px-4 text-sm">Cancel</button>
            <button disabled={saving} className="h-10 rounded-lg bg-indigo-500 px-4 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : "Save Fee"}</button>
          </div>
        </form>
      )}

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
        <label className="mb-5 flex max-w-md items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--field)] px-3">
          <IndianRupee size={16} className="text-[var(--muted)]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="h-11 w-full bg-transparent text-sm outline-none" placeholder="Search by student or title" />
        </label>
        {loading ? <Loader /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-[var(--muted)]">
                <tr className="border-b border-[var(--border)]">
                  <th className="py-3 font-medium">Student</th>
                  <th className="py-3 font-medium">Fee Title</th>
                  <th className="py-3 font-medium">Amount</th>
                  <th className="py-3 font-medium">Paid</th>
                  <th className="py-3 font-medium">Due Date</th>
                  <th className="py-3 font-medium">Status</th>
                  <th className="py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((fee) => (
                  <tr key={fee._id} className="border-b border-[var(--border)] last:border-0">
                    <td className="py-4 font-medium">{fee.student?.user?.name || "—"}</td>
                    <td className="py-4 text-[var(--muted)]">{fee.title}</td>
                    <td className="py-4">{money(fee.amount)}</td>
                    <td className="py-4 text-emerald-400">{money(fee.paidAmount)}</td>
                    <td className="py-4 text-[var(--muted)]">{fee.dueDate ? new Date(fee.dueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—"}</td>
                    <td className="py-4">
                      <span className={`rounded-md px-2 py-1 text-xs font-semibold capitalize ${statusBadge(fee.status)}`}>{fee.status}</span>
                    </td>
                    <td className="py-4">
                      {fee.status !== "paid" && (
                        <button type="button" onClick={() => { setCollecting(fee); setCollectAmount(String(fee.amount - fee.paidAmount)); }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600/20 px-3 text-xs font-semibold text-emerald-400 hover:bg-emerald-600/30">
                          Collect
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length && <p className="py-8 text-center text-sm text-[var(--muted)]">No fee records found.</p>}
          </div>
        )}
      </div>

      {/* Collect Payment Modal */}
      {collecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Collect Payment</h2>
              <button onClick={() => setCollecting(null)} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-[var(--field)]"><X size={18} /></button>
            </div>
            <p className="mb-1 text-sm font-medium">{collecting.student?.user?.name} — {collecting.title}</p>
            <p className="mb-4 text-sm text-[var(--muted)]">Due: {money(collecting.amount - collecting.paidAmount)}</p>
            <label className="block mb-3">
              <span className="mb-2 block text-sm font-medium">Amount (₹)</span>
              <input type="number" value={collectAmount} onChange={(e) => setCollectAmount(e.target.value)} min="1"
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none" />
            </label>
            <label className="block mb-4">
              <span className="mb-2 block text-sm font-medium">Payment Method</span>
              <select value={collectMethod} onChange={(e) => setCollectMethod(e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 text-sm outline-none">
                <option value="cash">Cash</option>
                <option value="online">Online Transfer</option>
                <option value="cheque">Cheque</option>
                <option value="dd">Demand Draft</option>
              </select>
            </label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setCollecting(null)} className="flex-1 h-11 rounded-lg border border-[var(--border)] text-sm">Cancel</button>
              <button type="button" onClick={handleCollect} disabled={saving}
                className="flex-1 h-11 rounded-lg bg-emerald-600 text-sm font-semibold text-white disabled:opacity-60 hover:bg-emerald-500">
                {saving ? "Processing…" : "Collect"}
              </button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}

function Fees() {
  const { user } = useAuth();
  if (user?.role === "student") return <StudentFeesView />;
  return <AdminFeesView />;
}

export default Fees;
