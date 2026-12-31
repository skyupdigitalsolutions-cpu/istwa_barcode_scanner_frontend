import { formatRupees } from '#shared';
import { cn } from '../../utils/cn.js';
import { shortMoney, toChart } from '../../utils/salesChart.js';
import { Card } from '../ui/Card.jsx';

function Tooltip({ bar, index, count }) {
  const place = (index < count / 3 && 'left-0') || (index >= (count * 2) / 3 && 'right-0') || 'left-1/2 -translate-x-1/2';
  return (
    <div role="tooltip" className={cn('pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-lg border border-line bg-surface p-3 text-sm whitespace-nowrap shadow-lg group-hover:block group-focus:block print:hidden!', place)}>
      <p className="text-muted">{bar.title}</p>
      <p className="text-base font-semibold">{formatRupees(bar.sales)}</p>
      <p>{bar.bills} {bar.bills === 1 ? 'bill' : 'bills'}, {bar.pieces} {bar.pieces === 1 ? 'piece' : 'pieces'}</p>
      <p>Collected {formatRupees(bar.collected)}</p>
    </div>
  );
}

// The bar is taller than its box, so only its top corners are round.
function Bar({ percent }) {
  return (
    <svg aria-hidden className="h-full w-full max-w-6">
      {percent > 0 && <rect x="0" y={`${100 - percent}%`} width="100%" height="110%" rx="4" className="fill-brand-600 group-hover:fill-zari group-focus:fill-zari" />}
    </svg>
  );
}

export function SalesChart({ days, range }) {
  const { bars, top, isMonthly } = toChart(days, range);
  const every = Math.ceil(bars.length / 5);
  return (
    <Card title={isMonthly ? 'Sales by month' : 'Sales by day'}>
      {top === 0 ? <p className="grid h-56 place-items-center text-muted">No sales in these dates.</p> : (
        <div className="flex gap-2 pt-2" role="img" aria-label="Bar chart of sales. The same numbers are in the table below.">
          <div aria-hidden className="flex h-56 w-10 shrink-0 flex-col justify-between text-right text-xs text-muted">
            {[top, top / 2, 0].map((value) => <span key={value} className="h-0 leading-0">{shortMoney(value)}</span>)}
          </div>
          <div className="relative min-w-0 flex-1 pb-6">
            <div aria-hidden className="absolute inset-x-0 top-0 flex h-56 flex-col justify-between">
              {[0, 1, 2].map((line) => <span key={line} className="border-t border-line" />)}
            </div>
            <div className="relative flex h-56 gap-0.5">
              {bars.map((bar, index) => (
                <div key={bar.key} tabIndex={-1} className="group relative flex min-w-0 flex-1 justify-center rounded-t outline-none hover:bg-canvas focus:bg-canvas">
                  <Bar percent={(bar.sales / top) * 100} />
                  <Tooltip bar={bar} index={index} count={bars.length} />
                  {index % every === 0 && <span aria-hidden className="absolute top-full pt-1 text-xs whitespace-nowrap text-muted">{bar.label}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
