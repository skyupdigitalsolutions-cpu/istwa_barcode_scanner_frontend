import { Camera, FileUp, LoaderCircle } from 'lucide-react';
import { getErrorMessage } from '../../utils/getErrorMessage.js';
import { buttonStyles } from '../ui/buttonStyles.js';
import { Card } from '../ui/Card.jsx';

const TYPES = 'image/jpeg,image/png,image/webp';

function FileButton({ icon: Icon, label, variant, onFile, className, ...props }) {
  return (
    <label className={buttonStyles(variant, `cursor-pointer focus-within:outline-2 focus-within:outline-brand-600 ${className ?? ''}`)}>
      <Icon aria-hidden className="size-5" /> {label}
      <input type="file" {...props} className="sr-only" onChange={(event) => {
        const [file] = event.target.files;
        event.target.value = '';
        if (file) onFile(file);
      }} />
    </label>
  );
}

export function ReceiptPicker({ reading, error, onFile }) {
  if (reading) {
    return (
      <Card>
        <div role="status" className="flex flex-col items-center gap-3 py-10 text-center">
          <LoaderCircle aria-hidden className="size-10 animate-spin text-brand-600" />
          <p className="text-lg font-semibold">Reading the receipt…</p>
          <p className="text-muted">This can take up to a minute. Please keep this page open.</p>
        </div>
      </Card>
    );
  }
  return (
    <Card>
      <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed border-field px-4 py-10 text-center">
        <p className="text-lg font-semibold">Add a photo or PDF of the supplier&apos;s receipt</p>
        <p className="max-w-lg text-muted">Any supplier and any layout. Keep the whole page in the photo, straight and in good light.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <FileButton icon={Camera} label="Take photo" accept={TYPES} capture="environment" onFile={onFile} className="md:hidden" />
          <FileButton icon={FileUp} label="Choose photo or PDF" variant="secondary" accept={`${TYPES},application/pdf`} onFile={onFile} />
        </div>
        <p className="text-sm text-muted">Nothing is saved until you check it.</p>
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-danger-soft p-3 text-danger">{getErrorMessage(error)}</p>}
    </Card>
  );
}
