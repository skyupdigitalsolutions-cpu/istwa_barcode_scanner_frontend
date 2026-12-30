import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Plus, Printer } from 'lucide-react';
import { useLocation, useParams } from 'react-router';
import { InvoiceActions } from '../components/invoices/InvoiceActions.jsx';
import { InvoiceDocument } from '../components/invoices/InvoiceDocument.jsx';
import { InvoiceHistory } from '../components/invoices/InvoiceHistory.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ButtonLink } from '../components/ui/ButtonLink.jsx';
import { Card } from '../components/ui/Card.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { Select } from '../components/ui/Select.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useInvoice } from '../hooks/useInvoices.js';
import { useSettings } from '../hooks/useSettings.js';
import { printPage } from '../utils/printPage.js';

const papers = [{ value: 'a4', label: 'A4' }, { value: 'receipt', label: 'Receipt' }];

function InvoiceView({ invoice, defaultPaper }) {
  const { state } = useLocation();
  const [paper, setPaper] = useState(defaultPaper);
  const toast = useToast();
  const print = useEffectEvent(() => printPage(invoice.invoice_no).catch(toast.error));
  const shouldPrint = useRef(Boolean(state?.print));

  useEffect(() => {
    if (!shouldPrint.current) return;
    shouldPrint.current = false;
    window.history.replaceState({ ...window.history.state, usr: null }, '');
    print();
  }, []);

  return (
    <>
      <PageHeader title={invoice.invoice_no}>
        <Select aria-label="Paper" className="w-28" options={papers} value={paper} onChange={(event) => setPaper(event.target.value)} />
        <Button icon={Printer} onClick={() => printPage(invoice.invoice_no).catch(toast.error)}>Print or save PDF</Button>
        <ButtonLink to="/bill" variant="secondary" icon={Plus}>New bill</ButtonLink>
        <InvoiceActions invoice={invoice} />
      </PageHeader>
      <Card className="print:rounded-none print:border-0 print:p-0">
        <InvoiceDocument invoice={invoice} paper={paper} />
      </Card>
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
      {({ invoice_paper: paper }) => (
        <QueryView query={invoice}>{(data) => <InvoiceView key={id} invoice={data} defaultPaper={paper} />}</QueryView>
      )}
    </QueryView>
  );
}
