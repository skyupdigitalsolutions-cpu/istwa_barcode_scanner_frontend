import { useEffect, useEffectEvent } from 'react';
import { CircleAlert, CircleCheck, TriangleAlert, X } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const SUCCESS_TIME = 4000;

const types = {
  success: { icon: CircleCheck, tone: 'text-success', role: 'status' },
  warning: { icon: TriangleAlert, tone: 'text-warning', role: 'status' },
  error: { icon: CircleAlert, tone: 'text-danger', role: 'alert' },
};

export function Toast({ type, message, onClose }) {
  const { icon: Icon, tone, role } = types[type];
  const close = useEffectEvent(onClose);

  useEffect(() => {
    if (type !== 'success') return undefined;
    const timer = setTimeout(() => close(), SUCCESS_TIME);
    return () => clearTimeout(timer);
  }, [type]);

  return (
    <div role={role} className="pointer-events-auto flex items-start gap-3 rounded-lg border border-line bg-surface p-3 shadow-lg">
      <Icon aria-hidden className={cn('mt-0.5 size-5 shrink-0', tone)} />
      <p className="flex-1 text-sm text-ink">{message}</p>
      <button type="button" onClick={onClose} aria-label="Close message" className="-m-2 grid size-11 place-items-center rounded-lg text-muted hover:bg-canvas">
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}
