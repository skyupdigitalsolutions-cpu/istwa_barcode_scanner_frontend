import { Pencil, ReceiptIndianRupee } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { InvoiceDocument } from './InvoiceDocument.jsx';

export function InvoicePreview({ invoice, paper, generating, onGenerate, onClose }) {
  return (
    <Modal title="Check the bill" wide onClose={onClose}>
      <p className="mb-4 rounded-lg bg-warning-soft p-3 text-sm text-warning">
        This is only a preview. The bill gets its number and is saved when you click Generate invoice.
      </p>
      <div className="rounded-lg border border-line bg-white p-4">
        <InvoiceDocument invoice={invoice} paper={paper} />
      </div>
      <div className="sticky bottom-0 mt-4 flex flex-wrap justify-end gap-2 bg-surface py-3">
        <Button variant="secondary" icon={Pencil} onClick={onClose}>Change something</Button>
        <Button icon={ReceiptIndianRupee} loading={generating} onClick={onGenerate}>Generate invoice</Button>
      </div>
    </Modal>
  );
}
