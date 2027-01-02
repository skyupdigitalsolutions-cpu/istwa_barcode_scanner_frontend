import { useState } from 'react';
import { Eye, UserPlus, Users } from 'lucide-react';
import { formatRupees } from '#shared';
import { CustomerDialog } from '../components/customers/CustomerDialog.jsx';
import { CustomerTabs } from '../components/customers/CustomerTabs.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { DataList } from '../components/ui/DataList.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { IconLink } from '../components/ui/IconLink.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { SearchInput } from '../components/ui/SearchInput.jsx';
import { Select } from '../components/ui/Select.jsx';
import { useCustomers } from '../hooks/useCustomers.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { formatDate } from '../utils/formatDate.js';

const columns = [
  { header: 'Customer', render: (row) => <span className="font-medium break-words">{row.name ?? 'No name'}</span> },
  { header: 'Mobile number', render: (row) => <span className="flex flex-wrap items-center gap-2 tabular-nums">{row.phone}{row.whatsapp_stopped && <Badge tone="danger">WhatsApp stopped</Badge>}</span> },
  { header: 'Bills', render: (row) => row.bills },
  { header: 'Bought for', render: (row) => formatRupees(row.total) },
  { header: 'Still to pay', render: (row) => (row.pending > 0 ? <span className="font-medium text-danger">{formatRupees(row.pending)}</span> : '–') },
  { header: 'Last bill', render: (row) => (row.last_at ? formatDate(row.last_at) : '–') },
];

const choices = [{ value: 'all', label: 'All customers' }, { value: 'stopped', label: 'WhatsApp stopped' }];

export function CustomersPage() {
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [whatsapp, setWhatsapp] = useState('all');
  const search = useDebouncedValue(text.trim());
  const customers = useCustomers({ search, page, whatsapp });
  return (
    <>
      <PageHeader title="Customers"><Button icon={UserPlus} onClick={() => setAdding(true)}>Add customer</Button></PageHeader>
      <CustomerTabs />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchInput label="Search name, mobile or GSTIN" value={text} onChange={(value) => { setText(value); setPage(1); }} />
        <Select aria-label="Show" className="shrink-0 sm:w-56" options={choices} value={whatsapp} onChange={(event) => { setWhatsapp(event.target.value); setPage(1); }} />
      </div>
      <QueryView query={customers}>
        {({ rows, total }) => (rows.length === 0
          ? <EmptyState icon={Users} message={whatsapp === 'stopped' ? 'No customer here has stopped WhatsApp messages.' : search ? 'No customer matches this search.' : 'No customers yet. A bill with a mobile number saves its customer here.'} />
          : (
            <>
              <DataList columns={columns} rows={rows} actions={(row) => <IconLink icon={Eye} label={`Open ${row.name ?? row.phone}`} to={`/customers/${row._id}`} />} />
              <Pagination page={page} total={total} onChange={setPage} />
            </>
          ))}
      </QueryView>
      {adding && <CustomerDialog onClose={() => setAdding(false)} />}
    </>
  );
}
