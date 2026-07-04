import PageShell from "../../components/ui/PageShell";

const PlaceholderPage = ({ title, subtitle }) => {
  return (
    <PageShell title={title} subtitle={subtitle}>
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
        <p className="text-sm text-[var(--muted)]">
          This module is ready for backend data, forms, tables, search, and reports.
        </p>
      </div>
    </PageShell>
  );
};

export default PlaceholderPage;

