import { useState } from 'react';
import { formatRupees } from '#shared';
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js';
import { useSarees } from '../../hooks/useSarees.js';
import { getErrorMessage } from '../../utils/getErrorMessage.js';
import { SearchInput } from '../ui/SearchInput.jsx';
import { StockCount } from './StockCount.jsx';
import { SareeSummary } from './SareeSummary.jsx';

function Results({ search, onPick, isBlocked }) {
  const { data, isPending, error } = useSarees({ search, status: 'active', page: 1, limit: 8 });
  if (error) return <p role="alert" className="p-3 text-sm text-danger">{getErrorMessage(error)}</p>;
  if (isPending) return <p className="p-3 text-sm text-muted">Searching…</p>;
  if (data.rows.length === 0) return <p className="p-3 text-sm text-muted">No saree matches this search.</p>;
  return (
    <ul className="divide-y divide-line">
      {data.rows.map((saree) => (
        <li key={saree._id}>
          <button type="button" disabled={isBlocked?.(saree)} onClick={() => onPick(saree)}
            className="flex w-full items-center justify-between gap-3 p-3 text-left enabled:hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600">
            <SareeSummary saree={saree} />
            <span className="shrink-0 text-right">
              <span className="block font-medium">{formatRupees(saree.price)}</span>
              <span className="text-sm text-muted">Stock: <StockCount saree={saree} /></span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// Blocked sarees are shown, but cannot be chosen.
export function SareePicker({ onPick, isBlocked }) {
  const [text, setText] = useState('');
  const search = useDebouncedValue(text.trim());
  return (
    <div>
      <SearchInput label="Search saree by name or code" value={text} onChange={setText} />
      {search && text && (
        <div className="mt-2 max-h-80 overflow-y-auto rounded-lg border border-line bg-surface">
          <Results search={search} isBlocked={isBlocked} onPick={(saree) => {
            onPick(saree);
            setText('');
          }} />
        </div>
      )}
    </div>
  );
}
