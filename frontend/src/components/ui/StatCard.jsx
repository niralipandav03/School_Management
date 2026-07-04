const StatCard = ({ label, value, detail, icon: Icon }) => {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--muted)]">{label}</p>
          <h2 className="mt-3 text-3xl font-bold text-[var(--text)]">{value}</h2>
        </div>
        {Icon ? (
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-500/15 text-indigo-400">
            <Icon size={20} />
          </span>
        ) : null}
      </div>
      {detail ? <p className="mt-4 text-sm text-[var(--muted)]">{detail}</p> : null}
    </div>
  );
};

export default StatCard;

