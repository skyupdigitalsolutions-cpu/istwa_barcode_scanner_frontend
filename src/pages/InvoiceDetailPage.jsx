import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Plus, Printer } from 'lucide-react';
import { useLocation, useParams } from 'react-router';
import { billName } from '#shared';
import { FollowUpCard } from '../components/customers/FollowUpCard.jsx';
import { InvoiceActions } from '../components/invoices/InvoiceActions.jsx';
import { InvoiceDocument } from '../components/invoices/InvoiceDocument.jsx';
import { InvoiceHistory } from '../components/invoices/InvoiceHistory.jsx';
import { SentMessages } from '../components/invoices/SentMessages.jsx';
import { ShareInvoice } from '../components/invoices/ShareInvoice.jsx';
import { SignatureHint } from '../components/invoices/SignatureHint.jsx';
import { PaymentsCard } from '../components/invoices/PaymentsCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ButtonLink } from '../components/ui/ButtonLink.jsx';
import { Card } from '../components/ui/Card.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { Select } from '../components/ui/Select.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useInvoice } from '../hooks/useInvoices.js';
import { useSendInvoice } from '../hooks/useShareInvoice.js';
import { useSettings } from '../hooks/useSettings.js';
import { printPage } from '../utils/printPage.js';

const papers = [{ value: 'a4', label: 'A4' }, { value: 'receipt', label: 'Receipt' }];

function InvoiceView({ invoice, settings }) {
  const { state } = useLocation();
  const [paper, setPaper] = useState(settings.invoice_paper);
  const toast = useToast();
  const print = useEffectEvent(() => printPage(billName(invoice)).catch(toast.error));
  const { mutate: send } = useSendInvoice({});
  // What was asked on the bill: print, and send to the customer. Each is done once.
  const start = useRef(state);

  useEffect(() => {
    const { print: shouldPrint, whatsapp } = start.current ?? {};
    start.current = null;
    if (!shouldPrint && !whatsapp) return;
    window.history.replaceState({ ...window.history.state, usr: null }, '');
    if (whatsapp) send({ id: invoice._id, phone: invoice.customer.phone });
    if (shouldPrint) print();
  }, [invoice, send]);

  return (
    <>
      <PageHeader title={billName(invoice)}>
        {invoice.invoice_no && <>
        <Select aria-label="Paper" className="w-28" options={papers} value={paper} onChange={(event) => setPaper(event.target.value)} />
        <Button icon={Printer} onClick={() => printPage(billName(invoice)).catch(toast.error)}>Print or save PDF</Button>
        </>}
        <ShareInvoice invoice={invoice} isWhatsappReady={settings.whatsapp_ready} />
        <ButtonLink to="/bill" variant="secondary" icon={Plus}>New bill</ButtonLink>
        <InvoiceActions invoice={invoice} />
      </PageHeader>
      <SentMessages messages={invoice.messages} />
      <SignatureHint invoice={invoice} settings={settings} />
      <PaymentsCard invoice={invoice} settings={settings} />
      <Card className="print:rounded-none print:border-0 print:p-0">
        <InvoiceDocument invoice={invoice} paper={paper} />
      </Card>
      <div className="mt-5 print:hidden">
        <FollowUpCard filter={{ invoice: invoice._id }} owner={{ invoice_id: invoice._id }}
          problem={invoice.customer.phone ? undefined : 'To add a follow-up, first add the mobile number with "Edit customer".'} />
      </div>
      <InvoiceHistory invoice={invoice} />
    </>
  );
}

export function InvoiceDetailPage() {
  const { id } = useParams();
  const invoice = useInvoice(id);
  const settings = useSettings();
  return (
    <QueryView query={settings}>
      {(shop) => (
        <QueryView query={invoice}>{(data) => <InvoiceView key={id} invoice={data} settings={shop} />}</QueryView>
      )}
    </QueryView>
  );
}
