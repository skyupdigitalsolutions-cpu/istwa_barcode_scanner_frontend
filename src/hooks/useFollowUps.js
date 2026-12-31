import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listFollowUps, saveFollowUp, setFollowUpDone } from '../api/customers.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { showServerErrors } from '../utils/showServerErrors.js';

const KEY = ['follow-ups'];

export const useFollowUps = (params, options) => useQuery({
  queryKey: [...KEY, params],
  queryFn: () => listFollowUps(params),
  placeholderData: keepPreviousData,
  ...options,
});

// For the bell.
export const useDueFollowUps = () => useFollowUps({ show: 'due', limit: 8 }, { refetchInterval: 60000 });

export function useSaveFollowUp({ setError, onSaved }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveFollowUp,
    onSuccess: async () => {
      await Promise.all([KEY, ['customers']].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
      toast.success('Follow-up saved');
      onSaved();
    },
    onError: (error) => {
      if (!showServerErrors(error, setError)) toast.error(error);
    },
  });
}

export function useSetFollowUpDone() {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setFollowUpDone,
    onSuccess: async (followUp) => {
      await queryClient.invalidateQueries({ queryKey: KEY });
      toast.success(followUp.done ? 'Follow-up done' : 'Follow-up opened again');
    },
    onError: toast.error,
  });
}
