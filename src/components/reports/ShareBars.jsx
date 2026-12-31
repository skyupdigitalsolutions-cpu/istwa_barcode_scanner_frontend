import { Card } from '../ui/Card.jsx';

// rows: { key, label, size, value, note }. The bar shows the size, the value is its text.
export function ShareBars({ title, rows, empty = 'Nothing in these dates.' }) {
  const top = Math.max(...rows.map((row) => row.size), 1);
  return (
    <Card title={title}>
      {rows.length === 0 && <p className="text-muted">{empty}</p>}
      <ul className="flex flex-col gap-4">
        {rows.map((row) => (
          <li key={row.key}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 font-medium break-words">{row.label}</span>
              <span className="shrink-0 tabular-nums">{row.value}</span>
            </div>
            <svg aria-hidden className="mt-1.5 h-2 w-full">
              <rect width="100%" height="100%" rx="4" className="fill-brand-50" />
              <rect width={`${(row.size / top) * 100}%`} height="100%" rx="4" className="fill-brand-600" />
            </svg>
            <p className="mt-1 text-sm text-muted">{row.note}</p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
