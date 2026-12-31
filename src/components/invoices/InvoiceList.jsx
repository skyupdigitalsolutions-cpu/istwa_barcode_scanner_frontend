import { Eye } from 'lucide-react';
import { billName, formatRupees, sumPayments } from '#shared';
import { formatDateTime } from '../../utils/formatDate.js';
import { Badge } from '../ui/Badge.jsx';
import { DataList } from '../ui/DataList.jsx';
import { IconLink } from '../ui/IconLink.jsx';

function Status({ invoice }) {
  if (invoice.status === 'cancelled') return <Badge tone="danger">Cancelled</Badge>;
  if (invoice.status === 'active') return <Badge tone="success">Paid</Badge>;
  return <Badge tone="warning">{formatRupees(invoice.totals.total - sumPayments(invoice.payments))} pending</Badge>;
}

const columns = [
  { header: 'Invoice', render: (invoice) => <span className="flex flex-wrap items-center gap-2 tabular-nums">{billName(invoice)}{invoice.with_gst === false && <Badge tone="warning">Without GST</Badge>}</span> },
  { header: 'Date', render: (invoice) => formatDateTime(invoice.created_at) },
  { header: 'Customer', render: (invoice) => invoice.customer.name ?? invoice.customer.phone ?? 'Walk-in customer' },
  { header: 'Total', render: (invoice) => <span className="font-medium">{formatRupees(invoice.totals.total)}</span> },
  { header: 'Status', render: (invoice) => <Status invoice={invoice} /> },
];

export function InvoiceList({ rows }) {
  return <DataList columns={columns} rows={rows} actions={(invoice) => (
    <IconLink icon={Eye} label={`Open ${billName(invoice)}`} to={`/invoices/${invoice._id}`} />
  )} />;
}
