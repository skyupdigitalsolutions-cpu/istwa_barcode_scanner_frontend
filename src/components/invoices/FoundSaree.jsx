import { formatRupees } from '#shared';
import { SareeSummary } from '../sarees/SareeSummary.jsx';

export function FoundSaree({ saree }) {
  const facts = [['Barcode', saree.barcode], ['HSN code', saree.hsn ?? '–'], ['Price', formatRupees(saree.price)], ['Stock', saree.stock ?? 'Not counted']];
  return (
    <div className="rounded-lg border border-line p-3">
      <SareeSummary saree={saree} />
      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {facts.map(([name, value]) => <div key={name}><dt className="text-muted">{name}</dt><dd className="font-medium">{value}</dd></div>)}
      </dl>
    </div>
  );
}
