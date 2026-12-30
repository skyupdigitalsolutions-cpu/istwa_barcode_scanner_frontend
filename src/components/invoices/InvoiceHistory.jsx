import { stateName } from '#shared';
import { formatDateTime } from '../../utils/formatDate.js';

const describe = ({ name, phone, gstin, address, state_code: state }) =>
  [name, phone, gstin && `GSTIN ${gstin}`, address, state && stateName(state)].filter(Boolean).join(', ') || 'Walk-in customer';

// Shown on the screen only, never printed.
export function InvoiceHistory({ invoice }) {
  if (!invoice.changes?.length) return null;
  return (
    <section className="mt-5 print:hidden">
      <h2 className="mb-2 font-medium">Changes</h2>
      <ul className="flex flex-col gap-2 text-sm text-muted">
        {[...invoice.changes].reverse().map((change) => (
          <li key={change.at}>{formatDateTime(change.at)}: {change.by_name} changed the customer. Earlier: {describe(change.before)}</li>
        ))}
      </ul>
    </section>
  );
}
