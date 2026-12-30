import { SareeLabel } from './SareeLabel.jsx';

// Only seen by the printer: one page for each label.
export function LabelSheet({ entries, size, fields }) {
  return (
    <div className="hidden print:block">
      {entries.flatMap(({ saree, count }) => Array.from({ length: count }, (_, copy) => (
        <div key={`${saree._id}-${copy}`} className="break-after-page last:break-after-auto">
          <SareeLabel saree={saree} size={size} fields={fields} />
        </div>
      )))}
    </div>
  );
}
