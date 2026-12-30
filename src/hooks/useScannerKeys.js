import { useEffect, useEffectEvent } from 'react';

const MAX_GAP = 60;

// Handheld scanners type very quickly. This catches a scan when no field is selected.
export function useScannerKeys(onScan) {
  const scan = useEffectEvent(onScan);
  useEffect(() => {
    let code = '';
    let lastTime = 0;
    function onKeyDown(event) {
      if (event.target.closest?.('input, textarea, select, dialog')) return;
      if (event.timeStamp - lastTime > MAX_GAP) code = '';
      lastTime = event.timeStamp;
      if (/^[a-z\d/-]$/i.test(event.key)) code += event.key;
      if (event.key === 'Enter' && code.length >= 6) {
        event.preventDefault();
        scan(code);
        code = '';
      }
    }
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, []);
}
