import { useState } from 'react';
import { CalendarClock, Check, Phone, RotateCcw } from 'lucide-react';
import { Link } from 'react-router';
import { indianToday } from '#shared';
import { useSetFollowUpDone } from '../../hooks/useFollowUps.js';
import { formatDate } from '../../utils/formatDate.js';
import { Badge } from '../ui/Badge.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { FollowUpDialog } from './FollowUpDialog.jsx';

function When({ followUp }) {
  const today = indianToday();
  if (followUp.done) return <Badge tone="success">Done</Badge>;
  if (followUp.date < today) return <Badge tone="danger">Late, {formatDate(followUp.date)}</Badge>;
  return <Badge tone="warning">{followUp.date === today ? 'Today' : formatDate(followUp.date)}</Badge>;
}

export function FollowUpList({ rows, showCustomer = false }) {
  const setDone = useSetFollowUpDone();
  const [changing, setChanging] = useState(null);
  return (
    <ul className="divide-y divide-line">
      {rows.map((row) => (
        <li key={row._id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
          <div className="min-w-0 flex-1 basis-60">
            <p className="flex flex-wrap items-center gap-2">
              {showCustomer && row.customer && <Link to={`/customers/${row.customer._id}`} className="font-semibold text-brand-600 underline">{row.customer.name ?? row.customer.phone}</Link>}
              <When followUp={row} />
            </p>
            {row.note && <p className="mt-1 break-words">{row.note}</p>}
            {row.invoice_id && <Link to={`/invoices/${row.invoice_id}`} className="text-sm text-muted underline">{row.bill}</Link>}
          </div>
          <div className="flex items-center">
            {showCustomer && row.customer && (
              <a href={`tel:+91${row.customer.phone}`} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-brand-600 hover:bg-canvas focus-visible:outline-2 focus-visible:outline-brand-600">
                <Phone aria-hidden className="size-4" />{row.customer.phone}
              </a>
            )}
            {!row.done && <IconButton icon={CalendarClock} label="Change date or note" onClick={() => setChanging(row)} />}
            <IconButton icon={row.done ? RotateCcw : Check} label={row.done ? 'Open again' : 'Mark as done'} tone={row.done ? undefined : 'text-success'}
              disabled={setDone.isPending} onClick={() => setDone.mutate({ id: row._id, done: !row.done })} />
          </div>
        </li>
      ))}
      {changing && <li><FollowUpDialog followUp={changing} onClose={() => setChanging(null)} /></li>}
    </ul>
  );
}
