import { useEffect, useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { Card } from '../ui/Card.jsx';

export function ReceiptPreview({ file }) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return (
    <Card title="Receipt">
      {file.type.startsWith('image/') && <img src={url} alt="Receipt" className="mb-3 max-h-96 w-full rounded-lg border border-line object-contain" />}
      <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 font-medium text-brand-600 underline">
        <ExternalLink aria-hidden className="size-4" /> Open in full size
      </a>
    </Card>
  );
}
