import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listUsers, saveUser } from '../api/users.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { showServerErrors } from '../utils/showServerErrors.js';

const KEY = ['users'];

export const useUsers = () => useQuery({ queryKey: KEY, queryFn: listUsers });

export function useSaveUser({ setError, onSaved }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveUser,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: KEY });
      toast.success('Staff login saved');
      onSaved();
    },
    onError: (error) => {
      if (!showServerErrors(error, setError)) toast.error(error);
    },
  });
}
