import { useMutation, useQueryClient } from '@tanstack/react-query';
import { saveSaree, uploadSareePhoto } from '../api/sarees.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { showServerErrors } from '../utils/showServerErrors.js';

export function useSaveSaree({ setError, onSaved }) {
  const toast = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, values, photo }) => {
      const saree = await saveSaree({ id, values });
      if (!photo) return { saree };
      // The saree is already saved here, so a photo problem must not look like a failed save.
      return uploadSareePhoto(saree._id, photo)
        .then((withPhoto) => ({ saree: withPhoto }), (photoError) => ({ saree, photoError }));
    },
    onSuccess: async ({ saree, photoError }, { andPrint }) => {
      await queryClient.invalidateQueries({ queryKey: ['sarees'] });
      if (photoError) toast.warning(`${saree.name} is saved, but the photo is not. Edit the saree to add it again.`);
      else toast.success(`${saree.name} saved`);
      onSaved(saree, andPrint);
    },
    onError: (error) => {
      if (!showServerErrors(error, setError)) toast.error(error);
    },
  });
}
