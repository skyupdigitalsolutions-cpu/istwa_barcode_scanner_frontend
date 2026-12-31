import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createPurchase, listPurchases, readReceipt, receiveReceipt, removePurchase } from '../api/purchases.api.js';
import { formatRupees } from '#shared';
import { useToast } from '../context/ToastContext.jsx';
import { shrinkPhoto } from '../utils/shrinkPhoto.js';
import { showServerErrors } from '../utils/showServerErrors.js';

export const usePurchases = (params) => useQuery({
  queryKey: ['purchases', params],
  queryFn: () => listPurchases(params),
  placeholderData: keepPreviousData,
});

function useRefresh() {
  const queryClient = useQueryClient();
  return () => Promise.all([['purchases'], ['sarees']].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}

export function useCreatePurchase({ setError, onSaved }) {
  const toast = useToast();
  const refresh = useRefresh();
  return useMutation({
    mutationFn: createPurchase,
    onSuccess: async (purchase) => {
      await refresh();
      toast.success(`${purchase.qty} pieces of ${purchase.name} added to stock`);
      if (purchase.new_selling_price) toast.warning(`${purchase.name} now sells for ${formatRupees(purchase.new_selling_price)}. Please print new stickers.`);
      onSaved();
    },
    onError: (error) => {
      if (!showServerErrors(error, setError)) toast.error(error);
    },
  });
}

export const useReadReceipt = ({ onRead }) => useMutation({
  mutationFn: async (file) => ({ file, receipt: await readReceipt(await shrinkPhoto(file)) }),
  onSuccess: onRead,
});

export function useReceiveReceipt({ setError, onSaved }) {
  const toast = useToast();
  const refresh = useRefresh();
  return useMutation({
    mutationFn: receiveReceipt,
    onSuccess: async ({ results }) => {
      await refresh();
      onSaved(results);
    },
    onError: (error) => {
      showServerErrors(error, setError);
      toast.error(error);
    },
  });
}

export function useRemovePurchase({ onRemoved }) {
  const toast = useToast();
  const refresh = useRefresh();
  return useMutation({
    mutationFn: removePurchase,
    onSuccess: async () => {
      await refresh();
      toast.success('Purchase moved to the recycle bin');
    },
    onError: toast.error,
    onSettled: onRemoved,
  });
}
