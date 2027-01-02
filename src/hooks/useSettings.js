import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSettings, saveSettings } from '../api/settings.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { showServerErrors } from '../utils/showServerErrors.js';

const KEY = ['settings'];

export const useSettings = () => useQuery({ queryKey: KEY, queryFn: getSettings });

export function useSaveSettings({ setError }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveSettings,
    onSuccess: (settings) => {
      queryClient.setQueryData(KEY, settings);
      queryClient.invalidateQueries({ queryKey: ['sarees'] });
      toast.success('Settings saved');
    },
    onError: (error) => {
      if (!showServerErrors(error, setError)) toast.error(error);
    },
  });
}
