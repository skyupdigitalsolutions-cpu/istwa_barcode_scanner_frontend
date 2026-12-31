import { SareePhoto } from './SareePhoto.jsx';

export function SareeSummary({ saree }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <SareePhoto photoKey={saree.photo_key} />
      <div className="min-w-0">
        <p className="font-medium break-words text-ink">{saree.name}</p>
        <p className="text-sm text-muted">{[saree.sku, saree.region, saree.fabric, saree.colour].filter(Boolean).join(' · ')}</p>
      </div>
    </div>
  );
}
