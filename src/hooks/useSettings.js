import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSettings, saveSettings, uploadLogo, uploadSignature } from '../api/settings.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { showServerErrors } from '../utils/showServerErrors.js';

const KEY = ['settings'];

export const useSettings = () => useQuery({ queryKey: KEY, queryFn: getSettings });

export function useSaveSettings({ setError }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ values, logo, signature }) => {
      let saved = await saveSettings(values);
      if (logo) saved = await uploadLogo(logo);
      if (signature) saved = await uploadSignature(signature);
      return saved;
    },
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
