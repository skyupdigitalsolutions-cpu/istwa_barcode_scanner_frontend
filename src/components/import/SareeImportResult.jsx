import { useState } from 'react';
import { Printer, Upload } from 'lucide-react';
import { useNavigate } from 'react-router';
import { formatRupees } from '#shared';
import { useSelection } from '../../hooks/useSelection.js';
import { toStickerEntry } from '../../utils/toStickerEntry.js';
import { ImportSummary } from './ImportSummary.jsx';
import { PrintSelectedBar } from '../sarees/PrintSelectedBar.jsx';
import { StockCount } from '../sarees/StockCount.jsx';
import { SareeSummary } from '../sarees/SareeSummary.jsx';
import { Button } from '../ui/Button.jsx';
import { ButtonLink } from '../ui/ButtonLink.jsx';
import { DataList } from '../ui/DataList.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { Pagination } from '../ui/Pagination.jsx';

const ON_PAGE = 20;
const columns = [
  { header: 'Saree', render: ({ saree }) => <SareeSummary saree={saree} /> },
  { header: 'Barcode', render: ({ saree }) => <span className="tabular-nums">{saree.barcode}</span> },
  { header: 'Price', render: ({ saree }) => formatRupees(saree.price) },
  { header: 'Stock', render: ({ saree }) => <StockCount saree={saree} /> },
  { header: 'Stickers', render: (row) => row.stickers },
];
const toEntry = (row) => toStickerEntry(row.saree, Math.max(1, row.stickers));

export function SareeImportResult({ results, onAgain, again = 'Import another file' }) {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const withStatus = (status) => results.filter((result) => result.status === status);
  const added = withStatus('added');
  const existing = withStatus('existing');
  const rows = [...added, ...existing].map((row) => ({ ...row, _id: row.saree._id }));
  const selection = useSelection();
  const print = (chosen) => navigate('/labels', { state: { entries: chosen.map(toEntry) } });
  const wanted = rows.filter((row) => row.status === 'added' && row.stickers > 0);

  return (
    <>
      <ImportSummary results={results} nameOf={(row) => row.values.name}>
          {wanted.length > 0 && <Button icon={Printer} onClick={() => print(wanted)}>Print all new stickers</Button>}
          <ButtonLink to="/sarees" variant="secondary">Go to sarees</ButtonLink>
          <Button variant="secondary" icon={Upload} onClick={onAgain}>{again}</Button>
      </ImportSummary>
      {rows.length > 0 && (
        <>
          <p className="mb-3 text-muted">To print only some, tick them, or click the printer beside one saree.</p>
          <DataList columns={columns} rows={rows.slice((page - 1) * ON_PAGE, page * ON_PAGE)}
            selection={{ ...selection, nameOf: (row) => row.saree.name }}
            actions={(row) => <IconButton icon={Printer} label={`Print stickers for ${row.saree.name}`} onClick={() => print([row])} />} />
          <Pagination page={page} total={rows.length} limit={ON_PAGE} onChange={setPage} />
          <PrintSelectedBar count={selection.rows.length} onClear={selection.clear} onPrint={() => print(selection.rows)} />
        </>
      )}
    </>
  );
}
