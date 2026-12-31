import { useEffect, useRef, useState } from 'react';
import { Eye, ReceiptIndianRupee } from 'lucide-react';
import { useNavigate } from 'react-router';
import { formatRupees, gstRateFor } from '#shared';
import { useToast } from '../../context/ToastContext.jsx';
import { PENDING } from '../../hooks/invoiceDraft.js';
import { useGenerateInvoice } from '../../hooks/useGenerateInvoice.js';
import { useInvoiceDraft } from '../../hooks/useInvoiceDraft.js';
import { usePhoneScanner } from '../../hooks/usePhoneScanner.js';
import { useScanSaree } from '../../hooks/useScanSaree.js';
import { playBeep } from '../../utils/playBeep.js';
import { soldOutMessage } from '../../utils/stock.js';
import { checkDraft, previewInvoice, toPreviewInvoice } from '../../utils/invoiceDraftRules.js';
import { SareePicker } from '../sarees/SareePicker.jsx';
import { CameraScanner } from '../scanner/CameraScanner.jsx';
import { PhoneConnection } from '../scanner/PhoneConnection.jsx';
import { ScanInput } from '../scanner/ScanInput.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { Checkbox } from '../ui/Checkbox.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { CorrectionNote } from './CorrectionNote.jsx';
import { CustomerFields } from './CustomerFields.jsx';
import { GstRateSelect } from './GstRateSelect.jsx';
import { InvoiceLines } from './InvoiceLines.jsx';
import { InvoicePreview } from './InvoicePreview.jsx';
import { PaymentFields } from './PaymentFields.jsx';
import { InvoiceTotals } from './InvoiceTotals.jsx';

export function BillEditor({ settings }) {
  const toast = useToast();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [draft, dispatch] = useInvoiceDraft();
  const [camera, setCamera] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [preview, setPreview] = useState(null);
  function add(saree) {
    const isInBill = draft.items.some((item) => item.barcode === saree.barcode);
    if (saree.stock === 0 && !isInBill) throw soldOutMessage(saree);
    dispatch({ type: 'add', saree });
  }
  function pick(saree) {
    try {
      add(saree);
    } catch (problem) {
      toast.error(problem);
    }
  }
  const scan = useScanSaree(add);

  const bill = { ...draft, round_off: draft.round_off ?? settings.round_off, gst_added: draft.gst_added ?? settings.gst_added,
    items: draft.items.map((item) => ({ ...item, gst_bp: draft.gst_bp ?? gstRateFor(item, settings) })) };
  const isPending = draft.payment.status === PENDING;
  const buttonText = isPending ? 'Save sale' : 'Generate invoice';
  const { lines, totals, isInterState } = previewInvoice(bill, settings.state_code);
  const check = checkDraft(bill, totals.total, settings.max_discount_bp);
  const errors = attempt > 0 ? check.errors : {};
  const generate = useGenerateInvoice({ items: draft.items, dispatch,
    onGenerated: (invoice) => navigate(`/invoices/${invoice._id}`, { state: { print: Boolean(invoice.invoice_no) } }) });

  const phone = usePhoneScanner((saree) => {
    if (generate.isPending) return toast.warning(`${saree.name} was scanned while the bill was being saved. Scan it again.`);
    // The bill has changed, so an open preview would be wrong.
    setPreview(null);
    playBeep(true);
    return pick(saree);
  });

  useEffect(() => {
    if (attempt > 0) formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [attempt]);

  function ifValid(next) {
    if (check.isValid) return next();
    setAttempt((count) => count + 1);
    return draft.items.length === 0 ? toast.warning('Scan at least one saree') : undefined;
  }

  const submit = () => ifValid(() => generate.mutate(check.values, { onError: () => setPreview(null) }));
  const openPreview = () => ifValid(() =>
    setPreview(toPreviewInvoice({ draft: bill, values: check.values, lines, totals, settings })));
  const button = (
    <Button icon={ReceiptIndianRupee} loading={generate.isPending} onClick={submit} className="w-full">
      {isPending ? buttonText : <span>Generate<span className="max-md:sr-only"> invoice</span></span>}
    </Button>
  );
  const withoutHsn = draft.items.filter((item) => !item.hsn).map((item) => item.name);
  const lastName = draft.items.find((item) => item.barcode === draft.last?.barcode)?.name;

  return (
    <div ref={formRef} className="grid items-start gap-5 pb-24 md:grid-cols-5 md:pb-0">
      <div className="flex min-w-0 flex-col gap-4 md:col-span-3">
        <CorrectionNote replaces={draft.replaces} onStop={() => dispatch({ type: 'clear' })} />
        <ScanInput onScan={scan} onOpenCamera={() => setCamera(true)} />
        <PhoneConnection phone={phone} />
        {camera && <CameraScanner onScan={scan} onClose={() => setCamera(false)} lastName={lastName} />}
        <SareePicker onPick={pick} />
        <InvoiceLines draft={bill} lines={lines} errors={errors} dispatch={dispatch} />
      </div>
      <div className="flex min-w-0 flex-col gap-4 md:col-span-2">
        <CustomerFields key={draft.request_id} draft={draft} total={totals.total} shopState={settings.state_code} errors={errors}
          onChange={(values) => dispatch({ type: 'details', values })} />
        {draft.customer.gstin && withoutHsn.length > 0 && (
          <p className="rounded-lg bg-warning-soft p-3 text-sm text-warning">
            HSN code is missing for {withoutHsn.join(', ')}. Bills for a customer with GSTIN need it.
          </p>
        )}
        <PaymentFields payment={draft.payment} total={totals.total} errors={errors}
          onChange={(payment) => dispatch({ type: 'details', values: { payment } })} />
        <Card>
          <GstRateSelect items={bill.items} rates={settings.gst_rates} onChange={(rate) => dispatch({ type: 'details', values: { gst_bp: rate } })} />
          <InvoiceTotals lines={lines} totals={totals} isInterState={isInterState} gstAdded={bill.gst_added} />
          <Checkbox label="Round off to a whole rupee" checked={bill.round_off}
            onChange={(event) => dispatch({ type: 'details', values: { round_off: event.target.checked } })} />
          <div className="mt-4 hidden flex-col gap-2 md:flex">
            <Button variant="secondary" icon={Eye} onClick={openPreview}>Preview bill</Button>
            {button}
          </div>
        </Card>
      </div>
      <div className="bottom-nav fixed inset-x-0 z-10 flex items-center gap-3 border-t border-line bg-surface px-4 py-3 md:hidden">
        <p className="shrink-0 text-lg font-semibold tabular-nums">{formatRupees(totals.total)}</p>
        <IconButton icon={Eye} label="Preview bill" className="border border-field" onClick={openPreview} />
        {button}
      </div>
      {preview && (
        <InvoicePreview invoice={preview} paper={settings.invoice_paper} buttonText={buttonText} generating={generate.isPending}
          onGenerate={submit} onClose={() => setPreview(null)} />
      )}
    </div>
  );
}
