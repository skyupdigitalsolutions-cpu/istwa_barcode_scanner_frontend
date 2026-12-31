import { useEffect, useEffectEvent } from 'react';
import { createKeyBuffer, rememberField } from '../utils/readerKeys.js';

const SILENCE = 200;
const FIELDS = 'input, textarea, select';
const isInDialogField = (element) => Boolean(element.closest?.('dialog') && element.matches(FIELDS));

// Catches the scans of a USB or Bluetooth barcode reader, wherever the cursor is on the page.
// Fields in a dialog keep what is scanned into them. "onOther" gets codes that are not from an ISTWA sticker.
export function useScannerKeys(onScan, { enabled = true, onOther } = {}) {
  const scan = useEffectEvent(onScan);
  const other = useEffectEvent((text) => onOther?.(text));
  useEffect(() => {
    if (!enabled) return undefined;
    const buffer = createKeyBuffer();
    let timer = null;

    function finish(event) {
      clearTimeout(timer);
      const found = buffer.read(Boolean(event));
      buffer.clear();
      if (!found) return;
      if (found.code) {
        // Enter must not press a button or send a form.
        event?.preventDefault();
        event?.stopPropagation();
        found.field?.();
        scan(found.code);
      } else if (event && !event.target.matches?.(FIELDS)) {
        event.preventDefault();
        other(found.other);
      }
    }

    function onKeyDown(event) {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || isInDialogField(event.target)) return;
      if (event.key === 'Enter' || event.key === 'Tab') finish(event);
      else if (event.key.length === 1) {
        buffer.add(event.key, event.timeStamp, rememberField(event.target));
        clearTimeout(timer);
        timer = setTimeout(finish, SILENCE);
      }
    }
    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [enabled]);
}
