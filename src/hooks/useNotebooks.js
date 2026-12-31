import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createNotebook, deleteNote, deleteNotebook, listNotebooks, openNotebook, saveNote } from '../api/notebooks.api.js';
import { useToast } from '../context/ToastContext.jsx';
import { showServerErrors } from '../utils/showServerErrors.js';

const KEY = ['notebooks'];

export const useNotebooks = () => useQuery({ queryKey: KEY, queryFn: listNotebooks });

// gcTime 0: opened notes and codes are not kept in memory after the notebook is closed.
function useNotebookAction(mutationFn, { onDone, setError, message }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    gcTime: 0,
    onSuccess: async (result, values) => {
      if (message) toast.success(message);
      if (mutationFn === createNotebook || mutationFn === deleteNotebook) await queryClient.invalidateQueries({ queryKey: KEY });
      onDone(result, values);
    },
    onError: (error) => {
      if (!setError || !showServerErrors(error, setError)) toast.error(error);
    },
  });
}

export const useCreateNotebook = (options) => useNotebookAction(createNotebook, { message: 'Notebook created', ...options });
export const useOpenNotebook = (options) => useNotebookAction(openNotebook, options);
export const useDeleteNotebook = (options) => useNotebookAction(deleteNotebook, { message: 'Notebook moved to the recycle bin', ...options });
export const useSaveNote = (options) => useNotebookAction(saveNote, { message: 'Note saved', ...options });
export const useDeleteNote = (options) => useNotebookAction(deleteNote, { message: 'Note moved to the recycle bin', ...options });
