import { useEffect, useId, useMemo } from 'react';
import { ImagePlus } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;
const MESSAGE = 'Use a JPG, PNG or WebP photo under 5 MB';

// 'whole' shows a wide picture, such as a signature, without cutting it.
export function PhotoUpload({ label, hint, whole = false, file, currentUrl, error, onSelect, onError }) {
  const id = useId();
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  const shown = preview ?? currentUrl;

  function choose(event) {
    const [chosen] = event.target.files;
    event.target.value = '';
    if (!chosen) return;
    const valid = TYPES.includes(chosen.type) && chosen.size <= MAX_SIZE;
    onError(valid ? null : MESSAGE);
    if (valid) onSelect(chosen);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      <label htmlFor={id} className="flex min-h-24 cursor-pointer items-center gap-4 rounded-lg border border-dashed border-field p-3 focus-within:outline-2 focus-within:outline-brand-600 hover:bg-canvas">
        {shown
          ? <img src={shown} alt="" onError={(event) => { event.currentTarget.hidden = true; }} className={cn('h-20 rounded-md', whole ? 'w-40 bg-white object-contain' : 'w-20 object-cover')} />
          : <ImagePlus aria-hidden className="size-8 text-muted" />}
        <span className="text-sm text-muted">{shown ? 'Change photo' : 'Add a photo'}</span>
        <input id={id} type="file" accept={TYPES.join(',')} onChange={choose} className="sr-only" />
      </label>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
  );
}
