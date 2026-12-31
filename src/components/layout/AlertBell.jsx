import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDueFollowUps } from '../../hooks/useFollowUps.js';
import { useLowStock } from '../../hooks/useSarees.js';
import { useSettings } from '../../hooks/useSettings.js';
import { FollowUpList } from '../customers/FollowUpList.jsx';
import { SareeSummary } from '../sarees/SareeSummary.jsx';
import { StockCount } from '../sarees/StockCount.jsx';
import { ButtonLink } from '../ui/ButtonLink.jsx';
import { Modal } from '../ui/Modal.jsx';

function StockAlerts({ sarees, onClose }) {
  const { isOwner } = useAuth();
  const { data: settings } = useSettings();
  const limit = settings?.low_stock_limit;
  const { rows = [], total = 0 } = sarees ?? {};
  let message = `Sarees with ${limit} or fewer pieces left.`;
  if (!Number.isInteger(limit)) message = 'Stock alerts are switched off.';
  else if (total === 0) message = `No saree has ${limit} or fewer pieces.`;

  return (
    <section>
      <h3 className="mb-1 font-semibold">Low stock</h3>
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
    </section>
  );
}

function DueFollowUps({ followUps, onClose }) {
  const { rows = [], total = 0 } = followUps ?? {};
  if (total === 0) return null;
  return (
    <section className="mb-5 border-b border-line pb-5">
      <h3 className="mb-3 font-semibold">Follow-ups for today</h3>
      <FollowUpList rows={rows} showCustomer />
      <ButtonLink to="/customers/follow-ups" variant="secondary" onClick={onClose} className="mt-4 w-full">Show all follow-ups</ButtonLink>
    </section>
  );
}

export function AlertBell() {
  const [open, setOpen] = useState(false);
  const { data: sarees } = useLowStock();
  const { data: followUps } = useDueFollowUps();
  const { pathname } = useLocation();
  const [openedOn, setOpenedOn] = useState(pathname);
  const count = (sarees?.total ?? 0) + (followUps?.total ?? 0);
  // A link inside the window leads to another page, so the window closes.
  const isOpen = open && openedOn === pathname;
  const close = () => setOpen(false);
  return (
    <>
      <button type="button" onClick={() => { setOpenedOn(pathname); setOpen(true); }} aria-label={count > 0 ? `Alerts: ${count}` : 'Alerts'}
        className="relative grid size-11 place-items-center rounded-lg text-ink hover:bg-line focus-visible:outline-2 focus-visible:outline-brand-600">
        <Bell aria-hidden className="size-6" />
        {count > 0 && (
          <span aria-hidden className="absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-xs font-semibold text-white">
            {count > 99 ? '99+' : count}
          </span>
        )}
      </button>
      {isOpen && (
        <Modal title="Alerts" onClose={close}>
          <DueFollowUps followUps={followUps} onClose={close} />
          <StockAlerts sarees={sarees} onClose={close} />
        </Modal>
      )}
    </>
  );
}
