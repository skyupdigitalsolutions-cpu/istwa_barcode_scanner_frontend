import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCustomer, listCustomers, removeCustomer, saveCustomer, setCustomerWhatsapp } from '../api/customers.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { showServerErrors } from '../utils/showServerErrors.js';

export const useCustomers = (params, options) => useQuery({
  queryKey: ['customers', 'list', params],
  queryFn: () => listCustomers(params),
  placeholderData: keepPreviousData,
  ...options,
});

export const useCustomer = (id) => useQuery({ queryKey: ['customers', 'one', id], queryFn: () => getCustomer(id) });

export function useSaveCustomer({ setError, onSaved }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveCustomer,
    onSuccess: async (customer) => {
      await Promise.all([['customers'], ['follow-ups']].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
      toast.success(`${customer.name} saved`);
      onSaved(customer);
    },
    onError: (error) => {
      if (!showServerErrors(error, setError)) toast.error(error);
    },
  });
}

export function useRemoveCustomer({ onRemoved }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeCustomer,
    onSuccess: () => {
      onRemoved();
      toast.success('Customer moved to the recycle bin');
      return Promise.all([['customers', 'list'], ['follow-ups']].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    },
    onError: toast.error,
  });
}

export function useCustomerWhatsapp({ onSaved }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setCustomerWhatsapp,
    onSuccess: async ({ stopped }) => {
      await queryClient.invalidateQueries({ queryKey: ['customers'] });
      toast.success(stopped ? 'No more invoices on WhatsApp for this customer' : 'WhatsApp messages are allowed again');
      onSaved();
    },
    onError: toast.error,
  });
}
