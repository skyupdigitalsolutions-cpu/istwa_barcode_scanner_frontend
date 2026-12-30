import { cn } from '../../utils/cn.js';

export function IconButton({ icon: Icon, label, tone = 'text-muted', className, ...props }) {
  return (
    <button type="button" title={label} {...props} aria-label={label}
      className={cn('grid size-11 shrink-0 place-items-center rounded-lg hover:bg-canvas',
        'focus-visible:outline-2 focus-visible:outline-brand-600 disabled:opacity-40', tone, className)}>
      <Icon aria-hidden className="size-5" />
    </button>
  );
}
