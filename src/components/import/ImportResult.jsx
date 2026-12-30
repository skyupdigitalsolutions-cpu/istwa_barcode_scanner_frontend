import { useState } from 'react';
import { CircleCheck, Printer, Upload } from 'lucide-react';
import { useNavigate } from 'react-router';
import { formatRupees } from '#shared';
import { useSelection } from '../../hooks/useSelection.js';
import { toStickerEntry } from '../../utils/toStickerEntry.js';
import { PrintSelectedBar } from '../sarees/PrintSelectedBar.jsx';
import { SareeSummary } from '../sarees/SareeSummary.jsx';
import { Button } from '../ui/Button.jsx';
import { ButtonLink } from '../ui/ButtonLink.jsx';
import { Card } from '../ui/Card.jsx';
import { DataList } from '../ui/DataList.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { Pagination } from '../ui/Pagination.jsx';

const ON_PAGE = 20;
const columns = [
  { header: 'Saree', render: ({ saree }) => <SareeSummary saree={saree} /> },
  { header: 'Barcode', render: ({ saree }) => <span className="tabular-nums">{saree.barcode}</span> },
  { header: 'Price', render: ({ saree }) => formatRupees(saree.price) },
  { header: 'Stickers', render: (row) => row.stickers },
];
const toEntry = (row) => toStickerEntry(row.saree, Math.max(1, row.stickers));

export function ImportResult({ results, onAgain }) {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const withStatus = (status) => results.filter((result) => result.status === status);
  const added = withStatus('added');
  const existing = withStatus('existing');
  const problems = withStatus('problem');
  const rows = [...added, ...existing].map((row) => ({ ...row, _id: row.saree._id }));
  const selection = useSelection();
  const print = (chosen) => navigate('/labels', { state: { entries: chosen.map(toEntry) } });
  const wanted = rows.filter((row) => row.status === 'added' && row.stickers > 0);

  return (
    <>
      <Card className="mb-5">
        <p className="flex items-center gap-2 text-lg font-semibold">
          <CircleCheck aria-hidden className="size-6 text-success" /> {added.length} added
        </p>
        {existing.length > 0 && <p className="mt-2 text-muted">{existing.length} were already imported earlier, so they were not added again.</p>}
        {problems.length > 0 && (
          <div className="mt-4 rounded-lg bg-danger-soft p-3 text-danger">
            <p className="font-medium">{problems.length} could not be added:</p>
            <ul className="mt-1 list-disc pl-5">
              {problems.map((row) => <li key={row.number}>Row {row.number}, {row.values.name}: {row.message}</li>)}
            </ul>
          </div>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          {wanted.length > 0 && <Button icon={Printer} onClick={() => print(wanted)}>Print all new stickers</Button>}
          <ButtonLink to="/sarees" variant="secondary">Go to sarees</ButtonLink>
          <Button variant="secondary" icon={Upload} onClick={onAgain}>Import another file</Button>
        </div>
      </Card>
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
