import { WifiOff } from 'lucide-react';
import { useOnline } from '../../hooks/useOnline.js';

export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <p role="status" className="sticky top-0 z-30 flex items-center justify-center gap-2 bg-warning px-4 py-2 text-sm text-white print:hidden">
      <WifiOff aria-hidden className="size-4 shrink-0" />
      You are offline. What you typed is kept; connect to the internet to continue.
    </p>
  );
}
