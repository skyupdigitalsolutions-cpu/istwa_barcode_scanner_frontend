import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { formatRupees } from '#shared';
import { getInvoiceLink, sendInvoiceByWhatsapp } from '../api/invoices.api.js';
import { useToast } from '../context/ToastContext.jsx';

export function useSendInvoice({ onSent }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendInvoiceByWhatsapp,
    onSuccess: (invoice, { phone }) => {
      queryClient.setQueryData(['invoices', 'one', invoice._id], invoice);
      toast.success(`Invoice sent to ${phone} on WhatsApp`);
      onSent?.();
    },
    onError: toast.error,
  });
}

// The address that opens WhatsApp with a ready message. It works without the WhatsApp Business account.
export function useWhatsappLink({ invoice, phone, shopName }) {
  const { data, error } = useQuery({ queryKey: ['invoice-link', invoice._id], queryFn: () => getInvoiceLink(invoice._id), staleTime: Infinity });
  if (!data) return { error };
  const message = `Thank you for shopping with ${shopName}!\n\nInvoice ${data.invoice_no}, total ${formatRupees(data.total)}.\nDownload your invoice: ${data.link}`;
  return { address: `https://wa.me/91${phone}?text=${encodeURIComponent(message)}` };
}
