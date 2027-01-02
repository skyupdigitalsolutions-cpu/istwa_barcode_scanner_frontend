import { useState } from 'react';
import { FileSpreadsheet, PackagePlus, Plus, ScanText, Trash2 } from 'lucide-react';
import { formatRupees } from '#shared';
import { PurchaseDialog } from '../components/purchases/PurchaseDialog.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ButtonLink } from '../components/ui/ButtonLink.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { DataList } from '../components/ui/DataList.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { IconButton } from '../components/ui/IconButton.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { SearchInput } from '../components/ui/SearchInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { usePurchases, useRemovePurchase } from '../hooks/usePurchases.js';
import { formatDate } from '../utils/formatDate.js';
import { formatPercent } from '../utils/numbers.js';

const columns = [
  { header: 'Saree', render: (row) => <><p className="font-medium break-words">{row.name}</p><p className="text-sm text-muted">{row.barcode}</p></> },
  { header: 'Date', render: (row) => formatDate(row.date) },
  { header: 'Pieces', render: (row) => row.qty },
  { header: 'Price', render: (row) => (row.price === undefined ? '–' : formatRupees(row.price)) },
  { header: 'GST', render: (row) => (row.gst ? <>{formatRupees(row.gst)}<span className="block text-sm text-muted">{formatPercent(row.gst_bp)}</span></> : '–') },
  { header: 'Total', render: (row) => (row.price === undefined ? '–' : formatRupees(row.price * row.qty + (row.gst ?? 0))) },
  { header: 'Supplier', render: (row) => <>{row.supplier ?? '–'}{row.invoice_no && <span className="block text-sm text-muted">{row.invoice_no}</span>}</> },
];

export function PurchasesPage() {
  const { isOwner } = useAuth();
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null);
  const search = useDebouncedValue(text.trim());
  const purchases = usePurchases({ search, page });
  const remove = useRemovePurchase({ onRemoved: () => setRemoving(null) });

  return (
    <>
      <PageHeader title="Purchases">
        <ButtonLink to="/purchases/import" variant="secondary" icon={FileSpreadsheet}>Import from Excel</ButtonLink>
        <Button variant="secondary" icon={Plus} onClick={() => setAdding(true)}>Add purchase</Button>
        <ButtonLink to="/purchases/scan" icon={ScanText}>Scan receipt</ButtonLink>
      </PageHeader>
      <div className="mb-4"><SearchInput label="Search saree, supplier or invoice" value={text} onChange={(value) => { setText(value); setPage(1); }} /></div>
      <QueryView query={purchases}>
        {({ rows, total }) => (rows.length === 0
          ? <EmptyState icon={PackagePlus} message={search ? 'No purchase matches this search.' : 'No purchases yet. Each purchase adds its pieces to the stock.'} />
          : (
            <>
              <DataList columns={columns} rows={rows} actions={isOwner
                ? (row) => <IconButton icon={Trash2} label={`Delete purchase of ${row.name}`} tone="text-danger" onClick={() => setRemoving(row)} /> : undefined} />
              <Pagination page={page} total={total} onChange={setPage} />
            </>
          ))}
      </QueryView>
      {adding && <PurchaseDialog onClose={() => setAdding(false)} />}
      {removing && (
        <ConfirmDialog title="Delete this purchase?" action="Delete purchase" loading={remove.isPending}
          onConfirm={() => remove.mutate(removing._id)} onClose={() => setRemoving(null)}>
          <p>{removing.qty} pieces of {removing.name} are taken out of the stock again. The purchase moves to the recycle bin, and you can restore it there.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
