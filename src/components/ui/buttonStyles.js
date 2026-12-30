import { cn } from '../../utils/cn.js';

const variants = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  secondary: 'border border-field bg-surface text-ink hover:bg-canvas',
  danger: 'bg-danger text-white hover:opacity-90',
};

export const buttonStyles = (variant = 'primary', className) => cn(
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-base font-medium',
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
  'disabled:cursor-not-allowed disabled:opacity-60',
  variants[variant],
  className,
);
