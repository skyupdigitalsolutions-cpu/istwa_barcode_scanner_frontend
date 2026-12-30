import { useState } from 'react';
import { Eye, FileText, Plus } from 'lucide-react';
import { formatRupees } from '#shared';
import { Badge } from '../components/ui/Badge.jsx';
import { ButtonLink } from '../components/ui/ButtonLink.jsx';
import { DataList } from '../components/ui/DataList.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { IconLink } from '../components/ui/IconLink.jsx';
import { Input } from '../components/ui/Input.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { SearchInput } from '../components/ui/SearchInput.jsx';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { useInvoices } from '../hooks/useInvoices.js';
import { formatDateTime } from '../utils/formatDate.js';

const columns = [
  { header: 'Invoice', render: (invoice) => <span className="tabular-nums">{invoice.invoice_no}</span> },
  { header: 'Date', render: (invoice) => formatDateTime(invoice.created_at) },
  { header: 'Customer', render: (invoice) => invoice.customer.name ?? invoice.customer.phone ?? 'Walk-in customer' },
  { header: 'Total', render: (invoice) => <span className="font-medium">{formatRupees(invoice.totals.total)}</span> },
  { header: 'Status', render: (invoice) => (invoice.status === 'active'
    ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Cancelled</Badge>) },
];

export function InvoicesPage() {
  const [text, setText] = useState('');
  const [dates, setDates] = useState({ from: '', to: '' });
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(text.trim());
  const invalidDates = Boolean(dates.from && dates.to && dates.from > dates.to);
  const invoices = useInvoices({ search, page, from: dates.from || undefined,
    to: (!invalidDates && dates.to) || undefined });

  const dateField = (name, label, error) => (
    <FormField label={label} error={error}>
      {(field) => <Input {...field} type="date" value={dates[name]}
        onChange={(event) => { setDates({ ...dates, [name]: event.target.value }); setPage(1); }} />}
    </FormField>
  );

  return (
    <>
      <PageHeader title="Invoices"><ButtonLink to="/bill" icon={Plus}>New bill</ButtonLink></PageHeader>
      <div className="mb-4 grid grid-cols-2 items-end gap-3 lg:grid-cols-4">
        <div className="col-span-2">
          <SearchInput label="Search number, name or mobile" value={text} onChange={(value) => { setText(value); setPage(1); }} />
        </div>
        {dateField('from', 'From')}
        {dateField('to', 'To', invalidDates ? 'Must be after the start date' : undefined)}
      </div>
      <QueryView query={invoices}>
        {({ rows, total }) => (rows.length === 0
          ? <EmptyState icon={FileText} message="No invoices found." />
          : (
            <>
              <DataList columns={columns} rows={rows} actions={(invoice) => (
                <IconLink icon={Eye} label={`Open ${invoice.invoice_no}`} to={`/invoices/${invoice._id}`} />
              )} />
              <Pagination page={page} total={total} onChange={setPage} />
            </>
          ))}
      </QueryView>
    </>
  );
}
