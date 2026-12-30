export function EmptyState({ icon: Icon, message, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line bg-surface px-4 py-10 text-center">
      <Icon aria-hidden className="size-8 text-muted" />
      <p className="text-muted">{message}</p>
      {children}
    </div>
  );
}
