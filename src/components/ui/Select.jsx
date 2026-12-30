import { cn } from '../../utils/cn.js';
import { fieldStyles } from './fieldStyles.js';

export function Select({ options, placeholder, className, ...props }) {
  return (
    <select {...props} className={cn(fieldStyles, className)}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
    </select>
  );
}
