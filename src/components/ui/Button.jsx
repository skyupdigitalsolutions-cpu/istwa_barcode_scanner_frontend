import { LoaderCircle } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { buttonStyles } from './buttonStyles.js';

export function Button({ variant, icon: Icon, loading, className, children, ...props }) {
  const ShownIcon = loading ? LoaderCircle : Icon;
  return (
    <button type="button" {...props} disabled={loading || props.disabled} className={buttonStyles(variant, className)}>
      {ShownIcon && <ShownIcon aria-hidden className={cn('size-5 shrink-0', loading && 'animate-spin')} />}
      {children}
    </button>
  );
}
