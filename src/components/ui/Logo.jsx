import { cn } from '../../utils/cn.js';

export function Logo({ className }) {
  return <img src="/istwa-logo.svg" alt="ISTWA" className={cn('object-contain', className)} />;
}
