import { useEffect, useRef, useState } from 'react';
import { Eye, PencilLine, ReceiptIndianRupee } from 'lucide-react';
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
import { checkDraft, previewInvoice, toPreviewInvoice, willSend } from '../../utils/invoiceDraftRules.js';
import { SareePicker } from '../sarees/SareePicker.jsx';
import { CameraScanner } from '../scanner/CameraScanner.jsx';
import { PhoneConnection } from '../scanner/PhoneConnection.jsx';
import { ReaderConnection } from '../scanner/ReaderConnection.jsx';
import { ScanInput } from '../scanner/ScanInput.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { Checkbox } from '../ui/Checkbox.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { BillTypeField } from './BillTypeField.jsx';
import { CorrectionNote } from './CorrectionNote.jsx';
import { CustomerFields } from './CustomerFields.jsx';
import { GstRateSelect } from './GstRateSelect.jsx';
import { InvoiceLines } from './InvoiceLines.jsx';
import { InvoicePreview } from './InvoicePreview.jsx';
import { ManualItemDialog } from './ManualItemDialog.jsx';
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
  // 'new', or the item that is being changed.
  const [manual, setManual] = useState(null);
  function add(saree, qty = 1) {
    const isInBill = draft.items.some((item) => item.barcode === saree.barcode);
    if (saree.stock === 0 && !isInBill) throw soldOutMessage(saree);
    dispatch({ type: 'add', saree, qty });
  }
  function pick(saree, qty) {
    try {
      add(saree, qty);
    } catch (problem) {
      toast.error(problem);
    }
  }
  const scan = useScanSaree((saree) => add(saree));

  const bill = { ...draft, round_off: draft.round_off ?? settings.round_off, gst_added: draft.gst_added ?? settings.gst_added,
    items: draft.items.map((item) => ({ ...item, gst_bp: draft.with_gst ? draft.gst_bp ?? gstRateFor(item, settings) : 0 })) };
  const isPending = draft.payment.status === PENDING;
  const buttonText = isPending ? 'Save sale' : 'Generate invoice';
  const { lines, totals, isInterState } = previewInvoice(bill, settings.state_code);
  const check = checkDraft(bill, totals.total, settings.max_discount_bp);
  const errors = attempt > 0 ? check.errors : {};
  const generate = useGenerateInvoice({ items: draft.items, dispatch,
    onGenerated: (invoice) => navigate(`/invoices/${invoice._id}`, { state: { print: Boolean(invoice.invoice_no), whatsapp: Boolean(invoice.invoice_no) && settings.whatsapp_ready && willSend(draft) } }) });

  function scanWithReader(code) {
    if (generate.isPending) return toast.warning('The bill is being saved. Scan the sticker again after that.');
    setPreview(null);
    return scan(code);
  }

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
    return draft.items.length === 0 ? toast.warning('Add at least one saree') : undefined;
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
        <div className="hidden flex-wrap gap-2 md:flex">
          <PhoneConnection phone={phone} />
          <ReaderConnection onScan={scanWithReader} onOther={() => toast.error('This is not an ISTWA saree sticker.')} />
        </div>
        {camera && <CameraScanner onScan={scan} onClose={() => setCamera(false)} lastName={lastName} />}
        <SareePicker onPick={(saree) => pick(saree)} />
        <div><Button variant="secondary" icon={PencilLine} onClick={() => setManual('new')}>Add item by hand</Button></div>
        <InvoiceLines draft={bill} lines={lines} errors={errors} dispatch={dispatch} onEdit={setManual} />
      </div>
      <div className="flex min-w-0 flex-col gap-4 md:col-span-2">
        <CustomerFields key={draft.request_id} draft={draft} total={totals.total} shopState={settings.state_code} canSend={settings.whatsapp_ready && !isPending} errors={errors}
          onChange={(values) => dispatch({ type: 'details', values })} />
        {draft.with_gst && draft.customer.gstin && withoutHsn.length > 0 && (
          <p className="rounded-lg bg-warning-soft p-3 text-sm text-warning">
            HSN code is missing for {withoutHsn.join(', ')}. Bills for a customer with GSTIN need it.
          </p>
        )}
        <PaymentFields payment={draft.payment} total={totals.total} errors={errors}
          onChange={(payment) => dispatch({ type: 'details', values: { payment } })} />
        <Card>
          <BillTypeField withGst={draft.with_gst} prefix={settings.invoice_prefix} onChange={(value) => dispatch({ type: 'details', values: { with_gst: value } })} />
          {draft.with_gst && <GstRateSelect items={bill.items} rates={settings.gst_rates} onChange={(rate) => dispatch({ type: 'details', values: { gst_bp: rate } })} />}
          <InvoiceTotals lines={lines} totals={totals} isInterState={isInterState} gstAdded={bill.gst_added} withGst={draft.with_gst} />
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
      {manual && (
        <ManualItemDialog item={manual === 'new' ? undefined : manual} gstAdded={bill.gst_added} onSaree={pick} onClose={() => setManual(null)}
          onSave={(values) => dispatch(manual === 'new' ? { type: 'add-manual', values } : { type: 'change', barcode: manual.barcode, values })} />
      )}
      {preview && (
        <InvoicePreview invoice={preview} paper={settings.invoice_paper} buttonText={buttonText} generating={generate.isPending}
          onGenerate={submit} onClose={() => setPreview(null)} />
      )}
    </div>
  );
}
