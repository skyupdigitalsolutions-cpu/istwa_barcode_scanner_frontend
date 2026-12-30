import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { IconButton } from './IconButton.jsx';

// The browser's own dialog keeps keyboard focus inside and closes with Escape.
// On a phone it is a sheet at the bottom; on larger screens it is centred.
export function Modal({ title, wide = false, onClose, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className={cn('mt-auto max-h-dvh w-full max-w-none overflow-y-auto rounded-t-2xl bg-surface p-5 pb-safe text-ink backdrop:bg-ink/50 sm:m-auto print:hidden',
        'sm:rounded-2xl sm:pb-5', wide ? 'sm:max-w-4xl' : 'sm:max-w-lg')}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={titleId} className="text-lg font-semibold">{title}</h2>
        <IconButton icon={X} label="Close" onClick={onClose} />
      </div>
      <div className="pb-5 sm:pb-0">{children}</div>
    </dialog>
  );
}
