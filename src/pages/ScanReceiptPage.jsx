import { useState } from 'react';
import { SareeImportResult } from '../components/import/SareeImportResult.jsx';
import { ReceiptPicker } from '../components/receipts/ReceiptPicker.jsx';
import { ReceiptReview } from '../components/receipts/ReceiptReview.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { useReadReceipt } from '../hooks/usePurchases.js';
import { useSettings } from '../hooks/useSettings.js';
import { toSavedSarees } from '../utils/receiptForm.js';

function Saved({ results, onAgain }) {
  const sarees = toSavedSarees(results);
  const repriced = sarees.filter((row) => row.isRepriced).map((row) => row.saree.name);
  return (
    <>
      {repriced.length > 0 && (
        <p className="mb-5 rounded-lg bg-warning-soft p-3 text-warning">
          The selling price changed for {repriced.join(', ')}. Every piece in stock needs a new sticker, so the sticker count covers all of them.
        </p>
      )}
      <SareeImportResult results={sarees} onAgain={onAgain} again="Scan another receipt" />
    </>
  );
}

// Photo of a supplier's receipt -> rows to check -> sarees and stock.
export function ScanReceiptPage() {
  const settings = useSettings();
  const [scanned, setScanned] = useState(null);
  const [results, setResults] = useState(null);
  const read = useReadReceipt({ onRead: setScanned });
  const restart = () => { setScanned(null); setResults(null); read.reset(); };

  return (
    <>
      <PageHeader title="Scan receipt" />
      {results && <Saved results={results} onAgain={restart} />}
      {!results && !scanned && <ReceiptPicker reading={read.isPending} error={read.error} onFile={read.mutate} />}
      {!results && scanned && (
        <QueryView query={settings}>
          {({ margin_rules: margins }) => <ReceiptReview receipt={scanned.receipt} file={scanned.file} margins={margins} onSaved={setResults} onCancel={restart} />}
        </QueryView>
      )}
    </>
  );
}
