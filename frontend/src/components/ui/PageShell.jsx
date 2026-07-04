const PageShell = ({ title, subtitle, children, actions }) => {
  return (
    <section className="animate-[fadeUp_0.25s_ease-out] space-y-6 text-[var(--text)]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-normal sm:text-3xl">{title}</h1>
          {subtitle ? <p className="mt-2 text-sm text-[var(--muted)]">{subtitle}</p> : null}
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>

      {children}
    </section>
  );
};

export default PageShell;
