import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { IMPORT_BATCH } from '#shared';
import { importSarees } from '../api/sarees.api.js';
import { useToast } from '../context/ToastContext.jsx';

// Sends the sarees in small groups. If one fails, importing again skips those already added.
export function useImportSarees() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [done, setDone] = useState(0);

  const mutation = useMutation({
    mutationFn: async (rows) => {
      setDone(0);
      const results = [];
      for (let start = 0; start < rows.length; start += IMPORT_BATCH) {
        const batch = rows.slice(start, start + IMPORT_BATCH);
        const answer = await importSarees(batch.map((row) => row.saree));
        results.push(...answer.results.map((result, index) => ({ ...batch[index], ...result })));
        setDone(results.length);
      }
      return results;
    },
    onSuccess: (results) => {
      const added = results.filter((result) => result.status === 'added').length;
      if (added > 0) toast.success(`${added} ${added === 1 ? 'saree' : 'sarees'} imported`);
    },
    onError: toast.error,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['sarees'] }),
  });
  return { ...mutation, done };
}
