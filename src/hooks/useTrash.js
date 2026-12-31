import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listTrash, restoreFromTrash } from '../api/trash.api.js';
import { useToast } from '../context/ToastContext.jsx';

export const useTrash = (params) => useQuery({ queryKey: ['trash', params], queryFn: () => listTrash(params), placeholderData: keepPreviousData, staleTime: 0 });

export function useRestore() {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: restoreFromTrash,
    onSuccess: ({ name }) => toast.success(`${name} is restored`),
    onError: toast.error,
    // Stock, reports and lists may all have changed.
    onSettled: () => queryClient.invalidateQueries(),
  });
}
