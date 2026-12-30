export function PageHeader({ title, children }) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
      <h1 className="text-2xl font-semibold text-ink">{title}</h1>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}
