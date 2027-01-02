import { useState } from 'react';
import { Link2, Trash2, Unlink2 } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import { formatRupees, gstOn, mrpFor, sellingPriceFor } from '#shared';
import { costOf, guessText } from '../../utils/receiptForm.js';
import { SareePicker } from '../sarees/SareePicker.jsx';
import { SareeSummary } from '../sarees/SareeSummary.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { ControlledField, RegisteredField } from '../ui/fields.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { Modal } from '../ui/Modal.jsx';
import { MoneyInput } from '../ui/MoneyInput.jsx';
import { WholeNumberInput } from '../ui/WholeNumberInput.jsx';

function sellingText(saree, cost, selling) {
  if (selling === null) return cost ? 'No margin is set for this price' : '–';
  return saree && saree.price !== selling ? `${formatRupees(selling)} (now ${formatRupees(saree.price)})` : formatRupees(selling);
}

function RowFacts({ row, cost, gstBp, margins }) {
  const { saree } = row;
  const isSame = saree && cost === saree.purchase_price;
  const selling = isSame ? saree.price : sellingPriceFor(cost, margins);
  // A typed MRP stays. One that was worked out follows a new selling price.
  const mrp = saree && (isSame || selling === saree.price || (saree.mrp && !saree.mrp_auto)) ? saree.mrp : mrpFor(cost, selling, margins);
  const total = row.qty * row.price;
  const facts = [['Total', Number.isInteger(total) ? formatRupees(total) : '–'],
    ...(gstBp > 0 && Number.isInteger(total) ? [['GST', formatRupees(gstOn(total, gstBp))]] : []),
    ...(cost === row.price ? [] : [['Purchase price with GST', formatRupees(cost)]]),
    ['Selling price', sellingText(saree, cost, selling)], ...(mrp ? [['MRP', formatRupees(mrp)]] : [])];
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
      {facts.map(([name, value]) => <div key={name} className="flex gap-1.5"><dt className="text-muted">{name}</dt><dd className="font-medium">{value}</dd></div>)}
    </dl>
  );
}

function NewSareeFields({ name, fabricHint }) {
  return (
    <>
      <div className="col-span-2 lg:col-span-6"><RegisteredField name={`${name}.name`} label="Saree name" required maxLength={100} placeholder="Add saree name" /></div>
      <div className="lg:col-span-3"><RegisteredField name={`${name}.region`} label="Region" required maxLength={50} placeholder="Add region" /></div>
      <div className="lg:col-span-3"><RegisteredField name={`${name}.fabric`} label="Fabric" required maxLength={50} placeholder="Add fabric" hint={fabricHint} /></div>
      <div className="col-span-2 lg:col-span-4"><RegisteredField name={`${name}.hsn`} label="HSN code" inputMode="numeric" maxLength={8} /></div>
    </>
  );
}

// One saree of the receipt: a new one, or more pieces of one that is already in the software.
export function ReceiptRow({ index, margins, onRemove }) {
  const name = `rows.${index}`;
  const { setValue } = useFormContext();
  const row = useWatch({ name });
  const [addGst, gstBp] = useWatch({ name: ['add_gst', 'gst_bp'] });
  const [choosing, setChoosing] = useState(false);
  const { saree } = row;
  const span = saree ? 'lg:col-span-2' : 'lg:col-span-4';

  return (
    <li className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2"><span className="text-sm text-muted">{index + 1}.</span>
          <Badge tone={saree ? 'warning' : 'success'}>{saree ? 'Adds to your stock' : 'New saree'}</Badge></div>
        <div className="flex">
          {saree
            ? <IconButton icon={Unlink2} label={`Row ${index + 1}: add as a new saree instead`} onClick={() => setValue(`${name}.saree`, null)} />
            : <IconButton icon={Link2} label={`Row ${index + 1}: choose a saree you already have`} onClick={() => setChoosing(true)} />}
          <IconButton icon={Trash2} label={`Remove row ${index + 1}`} tone="text-danger" onClick={onRemove} />
        </div>
      </div>
      <div className="grid grid-cols-2 items-start gap-3 lg:grid-cols-12">
        {saree
          ? <div className="col-span-2 lg:col-span-8"><SareeSummary saree={saree} /><p className="mt-1 text-sm text-muted">{saree.barcode}{Number.isInteger(saree.stock) && `, ${saree.stock} in stock`}</p></div>
          : <NewSareeFields name={name} fabricHint={guessText(row)} />}
        <div className={span}><ControlledField as={WholeNumberInput} name={`${name}.qty`} label="Pieces" required placeholder="Add pieces" /></div>
        <div className={span}><ControlledField as={MoneyInput} name={`${name}.price`} label="Price (each)" required placeholder="Add price" /></div>
      </div>
      <RowFacts row={row} gstBp={gstBp} cost={costOf(row.price, { add_gst: addGst, gst_bp: gstBp })} margins={margins} />
      {choosing && (
        <Modal title="Which saree is it?" onClose={() => setChoosing(false)}>
          <p className="mb-3 text-muted">The pieces of &quot;{row.name || `row ${index + 1}`}&quot; are added to the saree you choose.</p>
          <SareePicker onPick={(chosen) => { setValue(`${name}.saree`, chosen); setChoosing(false); }} />
          <div className="mt-4 flex justify-end"><Button variant="secondary" onClick={() => setChoosing(false)}>Go back</Button></div>
        </Modal>
      )}
    </li>
  );
}
