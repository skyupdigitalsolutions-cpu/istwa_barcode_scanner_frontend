import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';
import { useCustomers } from '../../hooks/useCustomers.js';
import { toCustomerForm } from '../../utils/customerForm.js';

const isSame = (customer, saved) => customer.phone === saved.phone && customer.name === (saved.name ?? '');

// Saved customers that match what is typed on the bill. One click fills in all details.
export function CustomerSuggestions({ customer, onPick }) {
  const typed = [customer.phone, customer.name].map((value) => value.trim()).find((value) => value.length >= 3) ?? '';
  const search = useDebouncedValue(typed);
  const { data } = useCustomers({ search, limit: 4 }, { enabled: search !== '' });
  const rows = typed && search ? data?.rows ?? [] : [];
  if (rows.length === 0 || rows.some((saved) => isSame(customer, saved))) return null;
  return (
    <div className="rounded-lg border border-line">
      <p className="border-b border-line px-3 py-2 text-sm text-muted">Saved customers</p>
      <ul className="divide-y divide-line">
        {rows.map((saved) => (
          <li key={saved._id}>
            <button type="button" onClick={() => onPick(toCustomerForm(saved))}
              className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-canvas focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600">
              <span className="min-w-0 break-words font-medium">{saved.name ?? 'No name'}</span>
              <span className="shrink-0 text-sm text-muted tabular-nums">{saved.phone}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
