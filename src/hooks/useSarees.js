import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { changeStock, fillMrp, getSaree, listSarees, removeSaree, setSareeActive } from '../api/sarees.api.js';
import { useToast } from '../context/ToastContext.jsx';

export const useSarees = (params) => useQuery({
  queryKey: ['sarees', 'list', params],
  queryFn: () => listSarees(params),
  placeholderData: keepPreviousData,
});

export const useLowStock = () => useQuery({
  queryKey: ['sarees', 'list', 'low'],
  queryFn: () => listSarees({ stock: 'low', status: 'active', limit: 8 }),
  refetchInterval: 60000,
});

export const useSaree = (id) => useQuery({
  queryKey: ['sarees', 'one', id],
  queryFn: () => getSaree(id),
  enabled: Boolean(id),
});

export function useChangeStock({ onSaved }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changeStock,
    onSuccess: (saree) => {
      toast.success(`${saree.name}: ${saree.stock} in stock`);
      onSaved();
    },
    onError: toast.error,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['sarees'] }),
  });
}

export function useFillMrp() {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fillMrp,
    onSuccess: async ({ count }) => {
      await queryClient.invalidateQueries({ queryKey: ['sarees'] });
      toast.success(count === 0 ? 'No saree without an MRP was found in your price ranges' : `MRP added to ${count} ${count === 1 ? 'saree' : 'sarees'}`);
    },
    onError: toast.error,
  });
}

export function useRemoveSaree({ onRemoved }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeSaree,
    onSuccess: () => toast.success('Saree moved to the recycle bin'),
    onError: toast.error,
    onSettled: () => {
      onRemoved();
      return queryClient.invalidateQueries({ queryKey: ['sarees'] });
    },
  });
}

export function useSetSareeActive() {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setSareeActive,
    onSuccess: async (saree) => {
      await queryClient.invalidateQueries({ queryKey: ['sarees'] });
      toast.success(`${saree.name} is ${saree.active ? 'shown again' : 'hidden'}`);
    },
    onError: toast.error,
  });
}
