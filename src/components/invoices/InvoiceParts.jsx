import { billName, formatRupees, NOT_RECORDED, paymentLabel, stateName, sumPayments } from '#shared';
import { cn } from '../../utils/cn.js';
import { formatDateTime } from '../../utils/formatDate.js';
import { photoUrl } from '../../utils/photoUrl.js';
import { Logo } from '../ui/Logo.jsx';

// The shop's own logo from Settings, or the ISTWA logo.
export function ShopLogo({ shop, wide, className }) {
  const style = cn('max-w-72 object-contain', className);
  return shop.logo_key ? <img src={photoUrl(shop.logo_key)} alt="" className={style} /> : <Logo wide={wide} className={style} />;
}

export function ShopDetails({ shop }) {
  return (
    <div>
      <ShopLogo shop={shop} className="mb-2 h-24" />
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

// A sale is a tax invoice only after it is fully paid.
export const documentTitle = (invoice) => (invoice.invoice_no ? 'Tax Invoice' : 'Sale: payment pending');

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
