import { useState } from 'react';
import { useNavigate } from 'react-router';
import { billName } from '#shared';
import { findSareeByBarcode } from '../../api/sarees.api.js';
import { draftReducer, invoiceToDraft } from '../../hooks/invoiceDraft.js';
import { hasSavedDraft, saveDraft } from '../../hooks/useInvoiceDraft.js';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';

export function CorrectItemsDialog({ invoice, onClose }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  // The stock is looked up first, so the bill cannot go above it. A saree that is no longer for sale is checked by the server.
  async function start() {
    setLoading(true);
    const found = await Promise.allSettled(invoice.lines.filter((line) => !line.manual).map((line) => findSareeByBarcode(line.barcode)));
    const sarees = found.filter(({ value }) => value).map(({ value }) => value);
    saveDraft(draftReducer(invoiceToDraft(invoice), { type: 'refresh', sarees }));
    navigate('/bill');
  }
  return (
    <Modal title={`Correct ${billName(invoice)}?`} onClose={onClose}>
      <ul className="flex list-disc flex-col gap-2 pl-5">
        <li>The bill opens with the same items and prices. Change quantity, discount, sarees or payment.</li>
        <li>When you save it, the corrected bill gets a new number and today&apos;s date.</li>
        <li>{billName(invoice)} is then cancelled automatically. Until then, nothing changes.</li>
      </ul>
      <p className="mt-4 rounded-lg bg-warning-soft p-3 text-sm text-warning">
        If this invoice is already in a GST return, ask your accountant first. A credit note may be needed.
        {hasSavedDraft() && ' Your unfinished new bill will be cleared.'}
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Go back</Button>
        <Button loading={loading} onClick={start}>Correct items</Button>
      </div>
    </Modal>
  );
}
