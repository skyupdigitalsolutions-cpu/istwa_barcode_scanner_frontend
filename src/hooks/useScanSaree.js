import { useRef } from 'react';
import { barcode as barcodeSchema } from '#shared';
import { findSareeByBarcode } from '../api/sarees.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { playBeep } from '../utils/playBeep.js';

// Looks up scans one after another, so quick scanning loses nothing.
export function useScanSaree(onFound) {
  const toast = useToast();
  const queue = useRef(Promise.resolve());

  async function lookUp(code) {
    const result = barcodeSchema.safeParse(code.trim());
    try {
      if (!result.success) throw result.error.issues[0].message;
      onFound(await findSareeByBarcode(result.data));
      playBeep(true);
    } catch (error) {
      playBeep(false);
      toast.error(error);
    }
  }

  return (code) => {
    queue.current = queue.current.then(() => lookUp(code));
    return queue.current;
  };
}
