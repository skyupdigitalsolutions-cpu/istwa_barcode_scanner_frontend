import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billName } from '#shared';
import { createInvoice } from '../api/invoices.api.js';
import { findSareeByBarcode } from '../api/sarees.api.js';
import { useToast } from '../context/ToastContext.jsx';

const NOT_CONFIRMED = 'We could not confirm that the bill was saved. Click the button again; it will not be saved twice.';

export function useGenerateInvoice({ items, dispatch, onGenerated }) {
  const toast = useToast();
  const queryClient = useQueryClient();

  async function refreshItems() {
    const results = await Promise.allSettled(items.filter((item) => !item.manual).map((item) => findSareeByBarcode(item.barcode)));
    dispatch({ type: 'refresh', sarees: results.filter((r) => r.value).map((r) => r.value) });
  }

  return useMutation({
    mutationFn: createInvoice,
    onSuccess: (invoice) => {
      queryClient.setQueryData(['invoices', 'one', invoice._id], invoice);
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['sarees'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      queryClient.invalidateQueries({ queryKey: ['follow-ups'] });
      if (invoice.customer_saved === false) toast.warning('The bill is saved, but the customer or follow-up was not. Please add it in Customers.');
      const saved = invoice.invoice_no ? `Invoice ${invoice.invoice_no} generated` : `${billName(invoice)} saved, payment pending`;
      toast.success(invoice.replaces_no ? `${saved}. ${invoice.replaces_no} is cancelled.` : saved);
      dispatch({ type: 'clear' });
      onGenerated(invoice);
    },
    onError: async (error) => {
      const code = error.response?.data?.code;
      if (code === 'PRICE_CHANGED' || code === 'NOT_ENOUGH_STOCK') {
        queryClient.invalidateQueries({ queryKey: ['settings'] });
        await refreshItems();
      }
      if (code === 'REQUEST_ALREADY_USED') dispatch({ type: 'new-request' });
      toast.error(error.request && !error.response && navigator.onLine ? NOT_CONFIRMED : error);
    },
  });
}
