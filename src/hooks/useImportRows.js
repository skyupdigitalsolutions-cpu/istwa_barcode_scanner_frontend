import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { IMPORT_BATCH } from '#shared';
import { useToast } from '../context/ToastContext.jsx';

// Sends the rows in small groups. If one fails, importing again skips those already added.
// 'send' is the request, 'toValues' gives what to send for a row, and 'names' are the words for one and many.
export function useImportRows({ send, toValues, names: [one, many] }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [done, setDone] = useState(0);

  const mutation = useMutation({
    mutationFn: async (rows) => {
      setDone(0);
      const results = [];
      for (let start = 0; start < rows.length; start += IMPORT_BATCH) {
        const batch = rows.slice(start, start + IMPORT_BATCH);
        const answer = await send(batch.map(toValues));
        results.push(...answer.results.map((result, index) => ({ ...batch[index], ...result })));
        setDone(results.length);
      }
      return results;
    },
    onSuccess: (results) => {
      const added = results.filter((result) => result.status === 'added').length;
      if (added > 0) toast.success(`${added} ${added === 1 ? one : many} imported`);
    },
    onError: toast.error,
    onSettled: () => ['sarees', 'purchases'].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] })),
  });
  return { ...mutation, done };
}
