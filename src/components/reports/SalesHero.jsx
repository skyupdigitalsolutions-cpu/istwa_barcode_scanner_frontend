import { TrendingDown, TrendingUp } from 'lucide-react';
import { formatRupees } from '#shared';

function Change({ now, before }) {
  if (before === 0) return <p className="text-brand-100 print:text-black">No sales in the days before, to compare with.</p>;
  const percent = Math.round(((now - before) / before) * 100);
  const Icon = percent < 0 ? TrendingDown : TrendingUp;
  return (
    <p className="flex items-start gap-2 text-brand-100 print:text-black">
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-zari" />
      <span><strong className="text-white print:text-black">{Math.abs(percent)}% {percent < 0 ? 'less' : 'more'}</strong> than the same number of days before ({formatRupees(before)})</span>
    </p>
  );
}

export function SalesHero({ sales }) {
  const facts = [['Bills', sales.bills], ['Pieces', sales.pieces], ['Average bill', formatRupees(sales.bills ? Math.round(sales.amount / sales.bills) : 0)]];
  return (
    <section className="flex flex-col justify-between gap-6 rounded-xl border-b-8 border-double border-zari bg-brand-900 p-5 text-white print:border print:bg-white print:text-black">
      <div>
        <h2 className="text-brand-100 print:text-black">Total sales</h2>
        <p className="mt-1 text-3xl font-semibold break-words xl:text-4xl">{formatRupees(sales.amount)}</p>
      </div>
      <Change now={sales.amount} before={sales.previous} />
      <dl className="grid grid-cols-3 gap-3 border-t border-brand-700 pt-4">
        {facts.map(([label, value]) => (
          <div key={label}><dt className="text-sm text-brand-100 print:text-black">{label}</dt><dd className="font-semibold break-words">{value}</dd></div>
        ))}
      </dl>
    </section>
  );
}
