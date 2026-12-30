import { useState } from 'react';
import { Upload } from 'lucide-react';
import { formatRupees } from '#shared';
import { formatPercent } from '../../utils/numbers.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { DataList } from '../ui/DataList.jsx';
import { Pagination } from '../ui/Pagination.jsx';

const ON_PAGE = 20;
const rupees = (value) => (Number.isFinite(value) ? formatRupees(value) : '–');
const columns = [
  { header: 'Saree', render: ({ values }) => (
    <><p className="font-medium break-words">{values.name || '–'}</p>
      <p className="text-sm text-muted">{[values.sku, values.fabric, values.colour].filter(Boolean).join(' · ')}</p></>) },
  { header: 'Excel row', render: (row) => row.number },
  { header: 'Price', render: ({ values }) => rupees(values.price) },
  { header: 'GST', render: ({ values }) => (Number.isFinite(values.gst_bp) ? formatPercent(values.gst_bp) : '–') },
  { header: 'Stickers', render: (row) => row.stickers ?? '–' },
  { header: 'Check', render: ({ problems }) => (problems.length === 0
    ? <Badge tone="success">Ready</Badge>
    : <ul className="text-sm text-danger">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul>) },
];

export function ImportCheck({ rows, importing, done, onImport, onReset }) {
  const [page, setPage] = useState(1);
  const ready = rows.filter((row) => row.problems.length === 0);
  const wrong = rows.length - ready.length;
  // Rows that need correction come first, so they are not missed.
  const sorted = [...rows].sort((a, b) => (b.problems.length > 0) - (a.problems.length > 0) || a.number - b.number);
  const shown = sorted.slice((page - 1) * ON_PAGE, page * ON_PAGE).map((row) => ({ ...row, _id: row.number }));

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg"><strong>{ready.length}</strong> ready{wrong > 0 && <span className="text-danger">, <strong>{wrong}</strong> to correct</span>}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={importing} onClick={onReset}>Choose another file</Button>
          <Button icon={Upload} loading={importing} disabled={ready.length === 0} onClick={() => onImport(ready)}>
            {importing ? `Importing ${done} of ${ready.length}` : `Import ${ready.length} ${ready.length === 1 ? 'saree' : 'sarees'}`}
          </Button>
        </div>
      </div>
      {wrong > 0 && (
        <p className="mb-4 rounded-lg bg-warning-soft p-3 text-warning">
          Rows with a problem are not imported. Correct them in Excel and choose the file again; sarees already imported are not added twice.
        </p>
      )}
      <DataList columns={columns} rows={shown} />
      <Pagination page={page} total={rows.length} limit={ON_PAGE} onChange={setPage} />
    </>
  );
}
