const ROWS = ['a', 'b', 'c', 'd'];

export function Skeleton() {
  return (
    <div role="status" className="flex flex-col gap-3">
      <span className="sr-only">Loading</span>
      {ROWS.map((row) => <div key={row} className="h-16 animate-pulse rounded-xl bg-line" />)}
    </div>
  );
}
