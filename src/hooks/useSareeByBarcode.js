import { useQuery } from '@tanstack/react-query';
import { barcode as barcodeSchema } from '#shared';
import { findSareeByBarcodeOnce } from '../api/sarees.api.js';
import { completeBarcode } from '../utils/completeBarcode.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';
import { useDebouncedValue } from './useDebouncedValue.js';

// Finds the saree while its barcode number is typed.
export function useSareeByBarcode(typed) {
  const settled = useDebouncedValue(typed.trim());
  const result = barcodeSchema.safeParse(completeBarcode(settled));
  const isReady = settled !== '' && settled === typed.trim();
  const { data, error, isFetching } = useQuery({
    queryKey: ['sarees', 'barcode', result.data],
    queryFn: ({ signal }) => findSareeByBarcodeOnce(result.data, signal),
    enabled: isReady && result.success,
    retry: false,
  });
  if (!isReady) return { searching: typed.trim() !== '' };
  if (!result.success) return { message: result.error.issues[0].message };
  return { saree: error || isFetching ? undefined : data, message: error && !isFetching ? getErrorMessage(error) : undefined, searching: isFetching };
}
