import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createInvoice } from '../api/invoices.api.js';
import { findSareeByBarcode } from '../api/sarees.api.js';
import { useToast } from '../context/ToastContext.jsx';

const NOT_CONFIRMED = 'We could not confirm the invoice. Click Generate again; it will not be created twice.';

export function useGenerateInvoice({ items, dispatch, onGenerated }) {
  const toast = useToast();
  const queryClient = useQueryClient();

  async function refreshPrices() {
    const results = await Promise.allSettled(items.map((item) => findSareeByBarcode(item.barcode)));
    dispatch({ type: 'refresh', sarees: results.filter((r) => r.value).map((r) => r.value) });
  }

  return useMutation({
    mutationFn: createInvoice,
    onSuccess: (invoice) => {
      queryClient.setQueryData(['invoices', 'one', invoice._id], invoice);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success(invoice.replaces_no
        ? `Invoice ${invoice.invoice_no} generated. ${invoice.replaces_no} is cancelled.`
        : `Invoice ${invoice.invoice_no} generated`);
      dispatch({ type: 'clear' });
      onGenerated(invoice);
    },
    onError: async (error) => {
      const code = error.response?.data?.code;
      if (code === 'PRICE_CHANGED') await refreshPrices();
      if (code === 'REQUEST_ALREADY_USED') dispatch({ type: 'new-request' });
      toast.error(error.request && !error.response && navigator.onLine ? NOT_CONFIRMED : error);
    },
  });
}
