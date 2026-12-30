import { cn } from '../../utils/cn.js';
import { fieldStyles } from './fieldStyles.js';

export function Input({ className, ...props }) {
  return <input type="text" autoComplete="off" {...props} className={cn(fieldStyles, className)} />;
}
