import { cn } from '../../utils/cn.js';
import { AlertBell } from '../layout/AlertBell.jsx';

// The bell stands in one line with the buttons. On phones it is at the top, next to the logo.
export function PageHeader({ title, children }) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
      <h1 className="text-2xl font-semibold text-ink">{title}</h1>
      <div className={cn('flex flex-wrap items-center gap-2', !children && 'hidden md:flex')}>
        {children}
        <div className="hidden md:block"><AlertBell /></div>
      </div>
    </header>
  );
}
