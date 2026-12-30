import { Shirt } from 'lucide-react';
import { photoUrl } from '../../utils/photoUrl.js';

export function SareePhoto({ photoKey }) {
  if (photoKey) return <img src={photoUrl(photoKey)} alt="" loading="lazy" className="size-12 shrink-0 rounded-md object-cover" />;
  return (
    <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-md bg-brand-50 text-brand-600">
      <Shirt className="size-5" />
    </span>
  );
}
