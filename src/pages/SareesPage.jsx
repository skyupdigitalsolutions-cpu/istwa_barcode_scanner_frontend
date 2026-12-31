import { useState } from 'react';
import { Boxes, Eye, EyeOff, FileSpreadsheet, Pencil, Plus, Printer, ScanText, Tags, Trash2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router';
import { formatRupees } from '#shared';
import { DeleteSareeDialog } from '../components/sarees/DeleteSareeDialog.jsx';
import { PrintSelectedBar } from '../components/sarees/PrintSelectedBar.jsx';
import { SareeSummary } from '../components/sarees/SareeSummary.jsx';
import { StockCount } from '../components/sarees/StockCount.jsx';
import { StockDialog } from '../components/sarees/StockDialog.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { ButtonLink } from '../components/ui/ButtonLink.jsx';
import { DataList } from '../components/ui/DataList.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { IconButton } from '../components/ui/IconButton.jsx';
import { IconLink } from '../components/ui/IconLink.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { SearchInput } from '../components/ui/SearchInput.jsx';
import { Select } from '../components/ui/Select.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { useSarees, useSetSareeActive } from '../hooks/useSarees.js';
import { useSelection } from '../hooks/useSelection.js';
import { toStickerEntry } from '../utils/toStickerEntry.js';

const statuses = [{ value: 'active', label: 'Shown' }, { value: 'low', label: 'Low stock' }, { value: 'hidden', label: 'Hidden' }, { value: 'all', label: 'All' }];
const columns = [
  { header: 'Saree', render: (saree) => <SareeSummary saree={saree} /> },
  { header: 'Barcode', render: (saree) => <span className="whitespace-nowrap tabular-nums">{saree.barcode}</span> },
  { header: 'Price', render: (saree) => formatRupees(saree.price) },
  { header: 'Stock', render: (saree) => <StockCount saree={saree} /> },
  { header: 'Status', render: (saree) => <Badge tone={saree.active ? 'success' : 'warning'}>{saree.active ? 'Shown' : 'Hidden'}</Badge> },
];

export function SareesPage() {
  const { isOwner } = useAuth();
  const [text, setText] = useState('');
  const [params, setParams] = useSearchParams();
  const status = params.get('show') ?? 'active';
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(text.trim());
  const sarees = useSarees({ search, page, ...(status === 'low' ? { status: 'active', stock: 'low' } : { status }) });
  const [stockOf, setStockOf] = useState(null);
  const [removing, setRemoving] = useState(null);
  const setActive = useSetSareeActive();
  const navigate = useNavigate();
  const selection = useSelection();
  const printSelected = () => navigate('/labels', { state: { entries: selection.rows.map((saree) => toStickerEntry(saree)) } });

  const actions = (saree) => (
    <>
      <IconButton icon={Boxes} label={`Change stock of ${saree.name}`} onClick={() => setStockOf(saree)} />
      {saree.active && <IconLink icon={Printer} label={`Print stickers for ${saree.name}`} to={`/labels?saree=${saree._id}`} />}
      <IconLink icon={Pencil} label={`Edit ${saree.name}`} to={`/sarees/${saree._id}`} />
      <IconButton icon={saree.active ? EyeOff : Eye} label={`${saree.active ? 'Hide' : 'Show'} ${saree.name}`}
        disabled={setActive.isPending} onClick={() => setActive.mutate({ id: saree._id, active: !saree.active })} />
      {isOwner && <IconButton icon={Trash2} label={`Delete ${saree.name}`} tone="text-danger" onClick={() => setRemoving(saree)} />}
    </>
  );

  return (
    <>
      <PageHeader title="Sarees">
        <ButtonLink to="/purchases/scan" variant="secondary" icon={ScanText}>Scan receipt</ButtonLink>
        <ButtonLink to="/sarees/import" variant="secondary" icon={FileSpreadsheet}>Import from Excel</ButtonLink>
        <ButtonLink to="/sarees/new" icon={Plus}>Add saree</ButtonLink>
      </PageHeader>
      <div className="mb-4 flex gap-2">
        <SearchInput label="Search name, code or barcode" value={text} onChange={(value) => { setText(value); setPage(1); }} />
        <Select aria-label="Show" className="w-32 shrink-0" options={statuses} value={status}
          onChange={(event) => { setParams({ show: event.target.value }, { replace: true }); setPage(1); }} />
      </div>
      <QueryView query={sarees}>
        {({ rows, total }) => (rows.length === 0
          ? <EmptyState icon={Tags} message={search ? 'No saree matches this search.' : 'No sarees here yet.'} />
          : (
            <>
              <DataList columns={columns} rows={rows} actions={actions} selection={{ ...selection, nameOf: (saree) => saree.name }} />
              <Pagination page={page} total={total} onChange={setPage} />
            </>
          ))}
      </QueryView>
      <PrintSelectedBar count={selection.rows.length} onClear={selection.clear} onPrint={printSelected} />
      {removing && <DeleteSareeDialog saree={removing} onClose={() => { selection.change([removing], false); setRemoving(null); }} />}
      {stockOf && <StockDialog saree={stockOf} onClose={() => setStockOf(null)} />}
    </>
  );
}
