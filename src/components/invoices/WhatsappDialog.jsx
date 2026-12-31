import { useState } from 'react';
import { ExternalLink, Send } from 'lucide-react';
import { sendInvoiceSchema } from '#shared';
import { useSendInvoice, useWhatsappLink } from '../../hooks/useShareInvoice.js';
import { getErrorMessage } from '../../utils/getErrorMessage.js';
import { Button } from '../ui/Button.jsx';
import { buttonStyles } from '../ui/buttonStyles.js';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';

export function WhatsappDialog({ invoice, isReady, onClose }) {
  const [phone, setPhone] = useState(invoice.customer.phone ?? '');
  const [touched, setTouched] = useState(false);
  const send = useSendInvoice({ onSent: onClose });
  const result = sendInvoiceSchema.safeParse({ phone });
  const number = result.data?.phone;
  const link = useWhatsappLink({ invoice, phone: number, shopName: invoice.shop.name });

  function submit(event) {
    event.preventDefault();
    setTouched(true);
    if (isReady && number) send.mutate({ id: invoice._id, phone: number });
  }

  return (
    <Modal title="Send invoice on WhatsApp" onClose={onClose}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <FormField label="Customer's WhatsApp number" required error={(touched || phone.length >= 10) && result.error?.issues[0].message}>
          {(field) => <Input {...field} inputMode="tel" maxLength={10} value={phone} onChange={(event) => setPhone(event.target.value)} />}
        </FormField>
        <p className="text-sm text-muted">
          {isReady ? `${invoice.invoice_no} is sent as a PDF file. The customer can open and download it.`
            : 'WhatsApp opens with a message and a private download link. Press send there.'}
        </p>
        {link.error && <p role="alert" className="text-sm text-danger">{getErrorMessage(link.error)}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          {link.address && number && (
            <a href={link.address} target="_blank" rel="noreferrer" className={buttonStyles(isReady ? 'secondary' : 'primary')}>
              <ExternalLink aria-hidden className="size-5" /> Open WhatsApp
            </a>
          )}
          {isReady && <Button type="submit" icon={Send} loading={send.isPending}>Send now</Button>}
        </div>
      </form>
    </Modal>
  );
}
