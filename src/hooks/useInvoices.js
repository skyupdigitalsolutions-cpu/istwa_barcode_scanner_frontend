import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cancelInvoice, changeInvoiceCustomer, getInvoice, listInvoices } from '../api/invoices.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { showServerErrors } from '../utils/showServerErrors.js';

export const useInvoices = (params) => useQuery({
  queryKey: ['invoices', 'list', params],
  queryFn: () => listInvoices(params),
  placeholderData: keepPreviousData,
});

export const useInvoice = (id) => useQuery({
  queryKey: ['invoices', 'one', id],
  queryFn: () => getInvoice(id),
});

export function useCancelInvoice({ onCancelled }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelInvoice,
    onSuccess: async (invoice) => {
      await queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success(`Invoice ${invoice.invoice_no} cancelled`);
      onCancelled();
    },
    onError: toast.error,
  });
}

export function useChangeCustomer({ setError, onSaved }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changeInvoiceCustomer,
    onSuccess: async (invoice) => {
      await queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success(`Customer of ${invoice.invoice_no} changed`);
      onSaved();
    },
    onError: (error) => {
      if (!showServerErrors(error, setError)) toast.error(error);
    },
  });
}
