export function StatTile({ icon: Icon, label, value, children }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600"><Icon className="size-5" /></span>
        <h2 className="text-sm text-muted">{label}</h2>
      </div>
      <div>
        <p className="text-xl font-semibold break-words lg:text-2xl">{value}</p>
        <p className="mt-1 text-sm text-muted">{children}</p>
      </div>
    </section>
  );
}
