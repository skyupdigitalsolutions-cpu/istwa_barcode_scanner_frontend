import { useEffect, useEffectEvent } from 'react';

const MAX_GAP = 60;

// Handheld scanners type very quickly. This catches a scan when no field is selected.
export function useScannerKeys(onScan) {
  const scan = useEffectEvent(onScan);
  useEffect(() => {
    let digits = '';
    let lastTime = 0;
    function onKeyDown(event) {
      if (event.target.closest?.('input, textarea, select, dialog')) return;
      if (event.timeStamp - lastTime > MAX_GAP) digits = '';
      lastTime = event.timeStamp;
      if (/^\d$/.test(event.key)) digits += event.key;
      if (event.key === 'Enter' && digits.length >= 6) {
        event.preventDefault();
        scan(digits);
        digits = '';
      }
    }
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, []);
}
