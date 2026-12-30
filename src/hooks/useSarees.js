import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSaree, listSarees, setSareeActive } from '../api/sarees.api.js';
import { useToast } from '../context/ToastContext.jsx';

export const useSarees = (params) => useQuery({
  queryKey: ['sarees', 'list', params],
  queryFn: () => listSarees(params),
  placeholderData: keepPreviousData,
});

export const useSaree = (id) => useQuery({
  queryKey: ['sarees', 'one', id],
  queryFn: () => getSaree(id),
  enabled: Boolean(id),
});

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
