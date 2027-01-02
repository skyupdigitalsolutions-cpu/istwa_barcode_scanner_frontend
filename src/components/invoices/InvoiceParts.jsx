import { billName, formatRupees, NOT_RECORDED, paymentLabel, stateName, sumPayments } from '#shared';
import { cn } from '../../utils/cn.js';
import { formatDateTime } from '../../utils/formatDate.js';
import { useSettings } from '../../hooks/useSettings.js';
import { SavedPicture } from '../ui/SavedPicture.jsx';

// The logo from Settings, or the one the bill was made with. The ISTWA artwork is used when neither can be shown.
export function ShopLogo({ shop, artwork, className }) {
  const { data: current } = useSettings();
  const style = cn('max-w-full object-contain', className);
  return <SavedPicture keys={[current?.logo_key, shop.logo_key]} alt="" className={style} instead={<img src={artwork} alt="ISTWA" className={style} />} />;
}

export function ShopDetails({ shop }) {
  return (
    <div>
      <ShopLogo shop={shop} artwork="/istwa-receipt-logo.svg" className="mx-auto mb-3 h-40" />
      <p className="text-lg font-bold">{shop.name}</p>
      <p className="whitespace-pre-line">{shop.address}</p>
      <p>{stateName(shop.state_code)} ({shop.state_code})</p>
      {shop.phone && <p>Phone: {shop.phone}</p>}
      <p>GSTIN: {shop.gstin}</p>
    </div>
  );
}

export function CustomerDetails({ customer }) {
  const { name, phone, gstin, address, state_code: state } = customer;
  if (!name && !phone) return <p>Walk-in customer</p>;
  return (
    <div>
      {name && <p className="font-semibold">{name}</p>}
      {address && <p className="whitespace-pre-line">{address}</p>}
      {state && <p>{stateName(state)} ({state})</p>}
      {phone && <p>Phone: {phone}</p>}
      {gstin && <p>GSTIN: {gstin}</p>}
    </div>
  );
}

export function BillNumber({ invoice }) {
  return (
    <>
      <p className="font-bold">{billName(invoice)}</p>
      <p>{formatDateTime(invoice.issued_at ?? invoice.created_at)}</p>
      {invoice.replaces_no && <p>Replaces {invoice.replaces_no}</p>}
      <p>Place of supply: {stateName(invoice.supply_state_code)} ({invoice.supply_state_code})</p>
    </>
  );
}

export function PaymentNote({ invoice }) {
  const payments = (invoice.payments ?? []).filter((payment) => payment.method !== NOT_RECORDED);
  const balance = invoice.totals.total - sumPayments(payments);
  return (
    <div className="mt-2">
      {payments.map((payment, index) => <p key={payment.id ?? index}>Paid by {paymentLabel(payment.method)}: {formatRupees(payment.amount)}</p>)}
      {!invoice.invoice_no && balance > 0 && <p className="font-bold">Still to pay: {formatRupees(balance)}</p>}
    </div>
  );
}

export function CancelledNote({ invoice }) {
  if (invoice.status !== 'cancelled') return null;
  return <p className="mb-3 border-2 border-danger p-2 text-center font-bold text-danger">CANCELLED: {invoice.cancel_reason}</p>;
}
