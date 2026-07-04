import { useEffect, useState } from "react";
import {
  BadgeCheck, CheckCircle2, CreditCard, ReceiptText,
  Smartphone, Building2, Wallet, X, AlertCircle, RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { getChildFees, getMyChildren, payChildFee } from "../../api/parentApi";

/* ── helpers ─────────────────────────────────────────────────────────── */
const STATUS_STYLE = {
  paid:    "bg-green-500/15 text-green-400 border-green-500/25",
  pending: "bg-yellow-500/15 text-yellow-400 border-yellow-500/25",
  overdue: "bg-red-500/15 text-red-400 border-red-500/25",
  partial: "bg-blue-500/15 text-blue-400 border-blue-500/25",
};

const PAYMENT_METHODS = [
  { key: "upi",         label: "UPI",          Icon: Smartphone,  color: "text-violet-400", bg: "bg-violet-500/10 border-violet-500/25" },
  { key: "card",        label: "Credit / Debit Card", Icon: CreditCard, color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/25"   },
  { key: "netbanking",  label: "Net Banking",  Icon: Building2,   color: "text-emerald-400",bg: "bg-emerald-500/10 border-emerald-500/25"},
  { key: "wallet",      label: "Wallet",       Icon: Wallet,      color: "text-amber-400",  bg: "bg-amber-500/10 border-amber-500/25"   },
];

/* ── Payment Modal ─────────────────────────────────────────────────────── */
const PayModal = ({ fee, studentId, onClose, onSuccess }) => {
  const [method,    setMethod]    = useState("upi");
  const [upiId,     setUpiId]     = useState("");
  const [cardNum,   setCardNum]   = useState("");
  const [expiry,    setExpiry]    = useState("");
  const [cvv,       setCvv]       = useState("");
  const [cardName,  setCardName]  = useState("");
  const [bank,      setBank]      = useState("");
  const [walletPh,  setWalletPh]  = useState("");
  const [paying,    setPaying]    = useState(false);
  const [receipt,   setReceipt]   = useState(null);

  const dueAmt = fee.amount - fee.paidAmount;

  const validate = () => {
    if (method === "upi"  && !upiId.trim())           return "Enter a valid UPI ID";
    if (method === "card" && cardNum.replace(/\s/g,"").length < 16) return "Enter a valid 16-digit card number";
    if (method === "card" && !expiry.match(/^\d{2}\/\d{2}$/))       return "Enter expiry as MM/YY";
    if (method === "card" && cvv.length < 3)          return "Enter valid CVV";
    if (method === "netbanking" && !bank)              return "Select a bank";
    if (method === "wallet" && walletPh.length < 10)  return "Enter wallet mobile number";
    return null;
  };

  const handlePay = async () => {
    const err = validate();
    if (err) { toast.error(err); return; }

    setPaying(true);
    // Simulate gateway delay
    await new Promise((r) => setTimeout(r, 1500));

    try {
      const result = await payChildFee(studentId, {
        feeId: fee._id,
        amount: dueAmt,
        paymentMethod: "online",
        transactionId: `TXN-${Date.now()}`,
      });
      setReceipt(result.data);
      toast.success("Payment successful!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Payment failed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  const handleDone = () => { onSuccess(); onClose(); };

  /* ── Success screen ── */
  if (receipt) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
        <div className="w-full max-w-sm rounded-3xl border border-green-500/20 bg-[var(--surface)] p-8 text-center shadow-2xl">
          <div className="mx-auto mb-5 h-20 w-20 rounded-full bg-green-500/15 flex items-center justify-center">
            <CheckCircle2 size={40} className="text-green-400" />
          </div>
          <h2 className="text-xl font-black text-[var(--text)]">Payment Successful!</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">Your payment has been processed.</p>

          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--field)] p-4 text-left space-y-2 text-sm">
            <Row label="Amount Paid"    value={`₹${receipt.amount?.toLocaleString()}`} />
            <Row label="Receipt No."    value={receipt.receiptNumber} mono />
            <Row label="Transaction ID" value={receipt.transactionId} mono />
            <Row label="Status"         value={<span className="text-green-400 font-bold capitalize">{receipt.feeStatus}</span>} />
            <Row label="Paid At"        value={new Date(receipt.paidAt).toLocaleString()} />
          </div>

          <button onClick={handleDone}
            className="mt-6 w-full rounded-xl bg-green-600 py-3 text-sm font-bold text-white hover:bg-green-500 transition">
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
      <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl overflow-hidden">

        {/* header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
          <div>
            <p className="font-black text-[var(--text)] text-lg">Pay Fee Online</p>
            <p className="text-xs text-[var(--muted)] mt-0.5">{fee.title}</p>
          </div>
          <button onClick={onClose} className="h-9 w-9 rounded-xl bg-[var(--field)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] transition">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* amount chip */}
          <div className="flex items-center justify-between rounded-2xl border border-amber-500/20 bg-amber-500/8 px-5 py-4">
            <p className="text-sm text-[var(--muted)]">Amount Due</p>
            <p className="text-2xl font-black text-amber-400">₹{dueAmt.toLocaleString()}</p>
          </div>

          {/* payment method tabs */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)] mb-3">Select Payment Method</p>
            <div className="grid grid-cols-2 gap-2">
              {PAYMENT_METHODS.map(({ key, label, Icon, color, bg }) => (
                <button key={key} onClick={() => setMethod(key)}
                  className={`flex items-center gap-2.5 rounded-xl border p-3.5 text-sm font-semibold transition-all ${
                    method === key
                      ? `${bg} ${color} scale-[1.02]`
                      : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--text)]/20"
                  }`}>
                  <Icon size={17} className={method === key ? color : "text-[var(--muted)]"} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* method-specific fields */}
          {method === "upi" && (
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">UPI Details</p>
              <Input label="UPI ID" placeholder="yourname@upi" value={upiId} onChange={setUpiId} />
              <div className="flex flex-wrap gap-2">
                {["GPay","PhonePe","Paytm","BHIM"].map(a => (
                  <button key={a} onClick={() => setUpiId(`${a.toLowerCase()}@upi`)}
                    className="px-3 py-1.5 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--muted)] hover:border-violet-500/50 hover:text-violet-400 transition">
                    {a}
                  </button>
                ))}
              </div>
            </div>
          )}

          {method === "card" && (
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Card Details</p>
              <Input label="Cardholder Name" placeholder="Name on card" value={cardName} onChange={setCardName} />
              <Input label="Card Number" placeholder="1234 5678 9012 3456" value={cardNum}
                onChange={(v) => setCardNum(v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim())} />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Expiry (MM/YY)" placeholder="12/27" value={expiry}
                  onChange={(v) => {
                    const d = v.replace(/\D/g,"").slice(0,4);
                    setExpiry(d.length > 2 ? `${d.slice(0,2)}/${d.slice(2)}` : d);
                  }} />
                <Input label="CVV" placeholder="•••" value={cvv}
                  onChange={(v) => setCvv(v.replace(/\D/g,"").slice(0,4))} type="password" />
              </div>
            </div>
          )}

          {method === "netbanking" && (
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Select Bank</p>
              <div className="grid grid-cols-2 gap-2">
                {["SBI","HDFC","ICICI","Axis","Kotak","PNB","BOI","Canara"].map(b => (
                  <button key={b} onClick={() => setBank(b)}
                    className={`py-2.5 rounded-xl border text-sm font-semibold transition ${
                      bank === b
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
                        : "border-[var(--border)] text-[var(--muted)] hover:border-[var(--text)]/20"
                    }`}>
                    {b}
                  </button>
                ))}
              </div>
            </div>
          )}

          {method === "wallet" && (
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Wallet Details</p>
              <Input label="Registered Mobile Number" placeholder="9876543210" value={walletPh}
                onChange={(v) => setWalletPh(v.replace(/\D/g,"").slice(0,10))} />
              <div className="flex flex-wrap gap-2">
                {["Paytm","Amazon Pay","PhonePe","Mobikwik"].map(w => (
                  <button key={w} className="px-3 py-1.5 rounded-xl border border-[var(--border)] text-xs font-semibold text-[var(--muted)] hover:border-amber-500/50 hover:text-amber-400 transition">
                    {w}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* security note */}
          <div className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <BadgeCheck size={13} className="text-green-400 shrink-0" />
            256-bit SSL encrypted · Safe & secure payment
          </div>
        </div>

        {/* footer */}
        <div className="px-6 py-4 border-t border-[var(--border)] flex gap-3">
          <button onClick={onClose}
            className="flex-1 rounded-xl border border-[var(--border)] py-3 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--field)] transition">
            Cancel
          </button>
          <button onClick={handlePay} disabled={paying}
            className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-amber-600 py-3 text-sm font-bold text-white hover:bg-amber-500 transition disabled:opacity-70">
            {paying
              ? <><RefreshCw size={14} className="animate-spin" /> Processing…</>
              : `Pay ₹${dueAmt.toLocaleString()}`}
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Helper UI components ─────────────────────────────────────────────── */
const Input = ({ label, placeholder, value, onChange, type = "text" }) => (
  <div>
    <label className="block text-xs font-semibold text-[var(--muted)] mb-1.5">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 py-2.5 text-sm text-[var(--text)] outline-none focus:border-amber-500 placeholder:text-[var(--muted)] transition"
    />
  </div>
);

const Row = ({ label, value, mono = false }) => (
  <div className="flex items-center justify-between">
    <span className="text-[var(--muted)]">{label}</span>
    <span className={`font-semibold text-[var(--text)] ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
  </div>
);

/* ══════════════════════════════════════════════════════════════════════════ */
const ParentFees = () => {
  const [children,  setChildren]  = useState([]);
  const [selected,  setSelected]  = useState(null);
  const [fees,      setFees]      = useState([]);
  const [summary,   setSummary]   = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [payFee,    setPayFee]    = useState(null); // fee to pay

  const loadChildren = () => {
    getMyChildren().then((res) => {
      const kids = res.data || [];
      setChildren(kids);
      if (kids.length > 0) setSelected(kids[0]._id);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadChildren(); }, []);

  const loadFees = () => {
    if (!selected) return;
    setLoading(true);
    getChildFees(selected)
      .then((res) => {
        setFees(res.data?.fees || []);
        setSummary({ pendingCount: res.data?.pendingCount, totalDue: res.data?.totalDue });
      })
      .catch(() => toast.error("Failed to load fees"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadFees(); }, [selected]);

  const selectedChild = children.find((c) => c._id === selected);

  return (
    <div className="space-y-6">
      {payFee && (
        <PayModal
          fee={payFee}
          studentId={selected}
          onClose={() => setPayFee(null)}
          onSuccess={loadFees}
        />
      )}

      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">Child Fees</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">View and pay your child's fee dues online</p>
      </div>

      {/* Child selector */}
      {children.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {children.map((c) => (
            <button key={c._id} onClick={() => setSelected(c._id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${
                selected === c._id
                  ? "bg-amber-600 text-white border-amber-600"
                  : "border-[var(--border)] text-[var(--muted)] hover:border-amber-500/50 hover:text-amber-400"
              }`}>
              {c.user?.name}
              {c.studentUniqueId && <span className="opacity-70 text-xs">{c.studentUniqueId}</span>}
            </button>
          ))}
        </div>
      )}

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center">
            <p className="text-3xl font-black text-[var(--text)]">{fees.length}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Total Records</p>
          </div>
          <div className="rounded-2xl border border-red-500/20 bg-red-500/8 p-5 text-center">
            <p className="text-3xl font-black text-red-400">{summary.pendingCount}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Pending / Overdue</p>
          </div>
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/8 p-5 text-center">
            <p className="text-3xl font-black text-amber-400">₹{(summary.totalDue || 0).toLocaleString()}</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Total Due</p>
          </div>
        </div>
      )}

      {/* Fee table */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        {loading ? (
          <div className="flex items-center gap-3 p-6 text-sm text-[var(--muted)]">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
            Loading fees…
          </div>
        ) : fees.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-14 text-center">
            <ReceiptText size={40} className="text-[var(--muted)]" />
            <p className="text-sm font-medium text-[var(--text)]">No fee records</p>
            <p className="text-xs text-[var(--muted)]">
              {children.length === 0 ? "Link a child first to view their fees." : "No fee records found for this student."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--field)]">
                <tr>
                  {["Description", "Total", "Paid", "Balance", "Due Date", "Status", "Action"].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-[var(--muted)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {fees.map((f) => {
                  const balance   = f.amount - f.paidAmount;
                  const isPayable = ["pending", "partial", "overdue"].includes(f.status);
                  return (
                    <tr key={f._id} className="hover:bg-[var(--field)]/50 transition-colors">
                      <td className="px-5 py-4 font-semibold text-[var(--text)]">{f.title || "Fee"}</td>
                      <td className="px-5 py-4 text-[var(--text)]">₹{f.amount?.toLocaleString()}</td>
                      <td className="px-5 py-4 text-green-400">₹{f.paidAmount?.toLocaleString()}</td>
                      <td className="px-5 py-4 font-bold text-red-400">{balance > 0 ? `₹${balance.toLocaleString()}` : "—"}</td>
                      <td className="px-5 py-4 text-[var(--muted)]">
                        {f.dueDate ? new Date(f.dueDate).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }) : "—"}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLE[f.status] || "bg-gray-500/15 text-gray-400"}`}>
                          {f.status === "paid" && <CheckCircle2 size={10} />}
                          {f.status === "overdue" && <AlertCircle size={10} />}
                          {f.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {isPayable ? (
                          <button
                            onClick={() => setPayFee(f)}
                            className="flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-500 transition-colors">
                            Pay Now
                          </button>
                        ) : (
                          <span className="flex items-center gap-1 text-xs font-semibold text-green-400">
                            <CheckCircle2 size={13} /> Paid
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentFees;
