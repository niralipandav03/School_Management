import { useEffect, useState } from "react";
import { BadgeCheck, Hash, Heart, Link2, Search, Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";
import { getMyChildren, linkChild, unlinkChild } from "../../api/parentApi";

const ParentChildren = () => {
  const [children, setChildren] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState("");
  const [linking,  setLinking]  = useState(false);

  const load = () => {
    setLoading(true);
    getMyChildren()
      .then((res) => setChildren(res.data || []))
      .catch(() => toast.error("Failed to load children"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleLink = async (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    setLinking(true);
    try {
      await linkChild(search.trim());
      toast.success("Child linked successfully!");
      setSearch("");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to link child");
    } finally {
      setLinking(false);
    }
  };

  const handleUnlink = async (studentId, name) => {
    if (!window.confirm(`Remove ${name} from your children list?`)) return;
    try {
      await unlinkChild(studentId);
      toast.success("Child removed");
      load();
    } catch {
      toast.error("Failed to remove child");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text)]">My Children</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Link your children using their <span className="font-semibold text-amber-400">Unique Student ID</span> (e.g. EDU-2025-00001) or roll number
        </p>
      </div>

      {/* How to find the ID */}
      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/8 p-4 flex items-start gap-3">
        <BadgeCheck size={18} className="text-amber-400 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold text-amber-300">How to link your child</p>
          <p className="text-[var(--muted)] mt-1">
            Enter your child's <strong className="text-amber-400">Unique Student ID</strong> (format: EDU-YYYY-XXXXX) shared by the school, or their <strong className="text-amber-400">Roll Number</strong>. The system will automatically detect which one you entered.
          </p>
        </div>
      </div>

      {/* Link form */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-4 font-semibold text-[var(--text)]">Link a Child</h2>
        <form onSubmit={handleLink} className="flex gap-3">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--field)] px-4 focus-within:border-amber-500 transition-colors">
            <Search size={16} className="text-[var(--muted)] shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Unique ID (EDU-2025-00001) or Roll No (STU001)"
              className="h-11 w-full bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
            />
          </div>
          <button
            type="submit"
            disabled={linking || !search.trim()}
            className="flex items-center gap-2 rounded-xl bg-amber-600 px-5 text-sm font-semibold text-white hover:bg-amber-500 disabled:opacity-60 transition-colors"
          >
            <Link2 size={16} />
            {linking ? "Linking…" : "Link Child"}
          </button>
        </form>
      </div>

      {/* Children list */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="mb-4 font-semibold text-[var(--text)]">
          Linked Children
          <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-bold text-amber-400">{children.length}</span>
        </h2>

        {loading ? (
          <div className="flex items-center gap-3 py-6 text-sm text-[var(--muted)]">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
            Loading children…
          </div>
        ) : children.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Users size={40} className="text-[var(--muted)]" />
            <p className="text-sm font-medium text-[var(--text)]">No children linked yet</p>
            <p className="text-xs text-[var(--muted)]">Use the form above to link your child with their Unique Student ID or roll number.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {children.map((child) => (
              <div key={child._id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--field)] p-5 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {/* avatar */}
                  <div className="h-12 w-12 rounded-2xl bg-amber-500/15 flex items-center justify-center shrink-0">
                    <Heart size={20} className="text-amber-400" />
                  </div>
                  <div>
                    <p className="font-bold text-[var(--text)] text-[15px]">{child.user?.name}</p>
                    {/* Unique ID badge */}
                    {child.studentUniqueId && (
                      <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 px-2.5 py-0.5">
                        <BadgeCheck size={11} className="text-amber-400" />
                        <span className="text-[11px] font-bold text-amber-400 tracking-wider">{child.studentUniqueId}</span>
                      </div>
                    )}
                    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-[var(--muted)]">
                      <span className="flex items-center gap-1"><Hash size={10} />Roll: {child.rollNumber}</span>
                      {child.class?.name && <span>Class: {child.class.name}</span>}
                      {child.section && <span>Section: {child.section}</span>}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleUnlink(child._id, child.user?.name)}
                  className="mt-1 rounded-xl p-2 text-red-400 hover:bg-red-500/10 transition-colors"
                  title="Remove child"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentChildren;
