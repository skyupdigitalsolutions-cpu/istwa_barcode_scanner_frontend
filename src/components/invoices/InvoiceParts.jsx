import { stateName } from '#shared';
import { photoUrl } from '../../utils/photoUrl.js';

export function ShopDetails({ shop }) {
  return (
    <div>
      {shop.logo_key && <img src={photoUrl(shop.logo_key)} alt="" className="mb-2 h-14 max-w-40 object-contain" />}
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

export function CancelledNote({ invoice }) {
  if (invoice.status !== 'cancelled') return null;
  return <p className="mb-3 border-2 border-danger p-2 text-center font-bold text-danger">CANCELLED: {invoice.cancel_reason}</p>;
}
