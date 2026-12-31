import { useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { DataList } from '../components/ui/DataList.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { SearchInput } from '../components/ui/SearchInput.jsx';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { useRestore, useTrash } from '../hooks/useTrash.js';
import { formatDateTime } from '../utils/formatDate.js';

const TYPES = { saree: 'Saree', customer: 'Customer', purchase: 'Purchase', notebook: 'Notebook', note: 'Note' };
const columns = [
  { header: 'Name', render: (row) => <><p className="font-medium break-words">{row.name}</p><p className="text-sm break-words text-muted">{row.detail}</p></> },
  { header: 'Type', render: (row) => <Badge tone="warning">{TYPES[row.type]}</Badge> },
  { header: 'Deleted', render: (row) => <>{formatDateTime(row.deleted_at)}<span className="block text-sm text-muted">by {row.deleted_by_name}</span></> },
];

export function TrashPage() {
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(text.trim());
  const trash = useTrash({ search, page });
  const restore = useRestore();

  const actions = (row) => (
    <Button variant="secondary" icon={RotateCcw} aria-label={`Restore ${row.name}`} disabled={restore.isPending} onClick={() => restore.mutate(row._id)}>Restore</Button>
  );

  return (
    <>
      <PageHeader title="Recycle bin" />
      <p className="mb-4 text-muted">Everything you delete is kept here. Click Restore to bring it back.</p>
      <div className="mb-4"><SearchInput label="Search deleted items" value={text} onChange={(value) => { setText(value); setPage(1); }} /></div>
      <QueryView query={trash}>
        {({ rows, total }) => (rows.length === 0
          ? <EmptyState icon={Trash2} message={search ? 'Nothing matches this search.' : 'The recycle bin is empty.'} />
          : (
            <>
              <DataList columns={columns} rows={rows} actions={actions} />
              <Pagination page={page} total={total} onChange={setPage} />
            </>
          ))}
      </QueryView>
    </>
  );
}
