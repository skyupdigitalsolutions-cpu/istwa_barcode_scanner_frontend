import { cn } from '../../utils/cn.js';
import { fieldStyles } from './fieldStyles.js';

export function Textarea({ className, rows = 3, ...props }) {
  return <textarea rows={rows} {...props} className={cn(fieldStyles, 'py-2', className)} />;
}
