import { ArrowLeft } from 'lucide-react';
import { useGoBack } from '../../hooks/useGoBack.js';
import { cn } from '../../utils/cn.js';
import { AlertBell } from '../layout/AlertBell.jsx';
import { IconButton } from './IconButton.jsx';

// The bell stands in one line with the buttons. On phones it is at the top, next to the logo.
// "onBack" is for a page that shows something of its own to close first.
export function PageHeader({ title, onBack, children }) {
  const goBack = useGoBack();
  const back = onBack ?? goBack;
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
      <div className="flex min-w-0 items-center gap-3">
        {back && <IconButton icon={ArrowLeft} label="Back" tone="text-ink" className="border border-field bg-surface" onClick={() => back()} />}
        <h1 className="min-w-0 text-2xl font-semibold wrap-anywhere text-ink">{title}</h1>
      </div>
      <div className={cn('flex flex-wrap items-center gap-2', !children && 'hidden md:flex')}>
        {children}
        <div className="hidden md:block"><AlertBell /></div>
      </div>
    </header>
  );
}
