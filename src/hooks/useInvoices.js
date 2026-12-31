import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addPayment, cancelInvoice, changeInvoiceCustomer, getInvoice, listInvoices } from '../api/invoices.api.js';
import { billName } from '#shared';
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
      queryClient.invalidateQueries({ queryKey: ['sarees'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      await queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success(`${billName(invoice)} cancelled`);
      onCancelled();
    },
    onError: toast.error,
  });
}

export function useAddPayment({ setErrors, onSaved }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addPayment,
    onSuccess: async (sale) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      await queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success(sale.invoice_no ? `Fully paid. Invoice ${sale.invoice_no} generated.` : 'Payment saved');
      onSaved(sale);
    },
    onError: (error) => {
      const fields = error.response?.data?.fields ?? [];
      if (fields.length > 0) setErrors(Object.fromEntries(fields.map(({ field, message }) => [field, message])));
      else toast.error(error);
    },
  });
}

export function useChangeCustomer({ setError, onSaved }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changeInvoiceCustomer,
    onSuccess: async (invoice) => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      await queryClient.invalidateQueries({ queryKey: ['invoices'] });
      toast.success(`Customer of ${billName(invoice)} changed`);
      onSaved();
    },
    onError: (error) => {
      if (!showServerErrors(error, setError)) toast.error(error);
    },
  });
}
