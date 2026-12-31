import { SareeLabel } from './SareeLabel.jsx';
import { A4_SHEET, A4_STICKERS } from './labelSizes.js';
import { SheetLabel } from './SheetLabel.jsx';

const toPages = (stickers) => Array.from({ length: Math.ceil(stickers.length / A4_STICKERS) },
  (_, page) => stickers.slice(page * A4_STICKERS, (page + 1) * A4_STICKERS));

// Only seen by the printer: one page for each label, or 24 labels on each A4 page.
export function LabelSheet({ entries, size, fields }) {
  const stickers = entries.flatMap(({ saree, count }) =>
    Array.from({ length: count }, (_, copy) => ({ key: `${saree._id}-${copy}`, saree })));
  return (
    <div className="hidden print:block">
      {size === A4_SHEET
        ? toPages(stickers).map((page) => (
          <div key={page[0].key} className="flex w-sheet-w p-sheet-margin flex-wrap content-start gap-x-sheet-gap-x gap-y-sheet-gap-y break-after-page page-label-a4 last:break-after-auto">
            {page.map(({ key, saree }) => <SheetLabel key={key} saree={saree} fields={fields} />)}
          </div>
        ))
        : stickers.map(({ key, saree }) => (
          <div key={key} className="break-after-page last:break-after-auto"><SareeLabel saree={saree} size={size} fields={fields} /></div>
        ))}
    </div>
  );
}
