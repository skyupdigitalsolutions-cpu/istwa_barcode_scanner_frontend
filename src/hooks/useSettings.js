import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSettings, removeLogo, saveSettings, uploadLogo } from '../api/settings.api.js';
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

const PICTURES = {
  logo: { name: 'Logo', upload: uploadLogo, remove: removeLogo },
};

// Saves the logo as soon as it is chosen. Without a file, it is removed.
export function useShopPicture(kind) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { name, upload, remove } = PICTURES[kind];
  return useMutation({
    mutationFn: (file) => (file ? upload(file) : remove()),
    onSuccess: (settings, file) => {
      queryClient.setQueryData(KEY, settings);
      toast.success(`${name} ${file ? 'saved' : 'removed'}`);
    },
    onError: toast.error,
  });
}
