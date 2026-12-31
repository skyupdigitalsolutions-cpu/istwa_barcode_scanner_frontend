import { cn } from '../../utils/cn.js';

export function Logo({ wide = false, className }) {
  return <img src={wide ? '/istwa-logo-wide.svg' : '/istwa-logo.svg'} alt="ISTWA" className={cn('object-contain', className)} />;
}
