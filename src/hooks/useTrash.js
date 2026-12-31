import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { eraseFromTrash, listTrash, restoreFromTrash } from '../api/trash.api.js';
import { useToast } from '../context/ToastContext.jsx';

const KEY = ['trash'];

export const useTrash = (params) => useQuery({ queryKey: [...KEY, params], queryFn: () => listTrash(params), placeholderData: keepPreviousData, staleTime: 0 });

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

export function useErase({ onErased }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: eraseFromTrash,
    onSuccess: () => toast.success('Deleted for good'),
    onError: toast.error,
    onSettled: () => {
      onErased();
      return queryClient.invalidateQueries({ queryKey: KEY });
    },
  });
}
