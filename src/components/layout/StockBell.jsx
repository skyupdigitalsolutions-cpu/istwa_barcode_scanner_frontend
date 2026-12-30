import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLowStock } from '../../hooks/useSarees.js';
import { useSettings } from '../../hooks/useSettings.js';
import { SareeSummary } from '../sarees/SareeSummary.jsx';
import { StockCount } from '../sarees/StockCount.jsx';
import { ButtonLink } from '../ui/ButtonLink.jsx';
import { Modal } from '../ui/Modal.jsx';

function AlertList({ sarees, onClose }) {
  const { isOwner } = useAuth();
  const { data: settings } = useSettings();
  const limit = settings?.low_stock_limit;
  const { rows = [], total = 0 } = sarees ?? {};
  let message = `Sarees with ${limit} or fewer pieces left.`;
  if (!Number.isInteger(limit)) message = 'Stock alerts are switched off.';
  else if (total === 0) message = `No saree has ${limit} or fewer pieces.`;

  return (
    <Modal title="Stock alerts" onClose={onClose}>
      <p className="text-muted">{message}{isOwner && <> <Link to="/settings" onClick={onClose} className="text-brand-600 underline">Change in Settings</Link></>}</p>
      <ul className="mt-3 divide-y divide-line">
        {rows.map((saree) => (
          <li key={saree._id}>
            <Link to={`/sarees/${saree._id}`} onClick={onClose} className="flex items-center justify-between gap-3 py-3 hover:bg-canvas">
              <SareeSummary saree={saree} />
              <span className="shrink-0"><StockCount saree={saree} /></span>
            </Link>
          </li>
        ))}
      </ul>
      {total > rows.length && <ButtonLink to="/sarees?show=low" variant="secondary" onClick={onClose} className="mt-4 w-full">Show all {total}</ButtonLink>}
    </Modal>
  );
}

export function StockBell() {
  const [open, setOpen] = useState(false);
  const { data } = useLowStock();
  const count = data?.total ?? 0;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={count > 0 ? `Stock alerts: ${count}` : 'Stock alerts'}
        className="relative grid size-11 place-items-center rounded-lg text-ink hover:bg-line focus-visible:outline-2 focus-visible:outline-brand-600">
        <Bell aria-hidden className="size-6" />
        {count > 0 && (
          <span aria-hidden className="absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-xs font-semibold text-white">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>
      {open && <AlertList sarees={data} onClose={() => setOpen(false)} />}
    </>
  );
}
