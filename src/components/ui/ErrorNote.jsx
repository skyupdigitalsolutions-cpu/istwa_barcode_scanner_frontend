import { CircleAlert } from 'lucide-react';
import { getErrorMessage } from '../../utils/getErrorMessage.js';

export function ErrorNote({ error }) {
  if (!error) return null;
  return (
    <p role="alert" className="flex gap-2 rounded-lg bg-danger-soft p-3 text-danger">
      <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />{getErrorMessage(error)}
    </p>
  );
}
