import { useState } from 'react';
import { LARGE_INVOICE, STATES } from '#shared';
import { PENDING } from '../../hooks/invoiceDraft.js';
import { isSendChosen, needsPhoneToSend } from '../../utils/invoiceDraftRules.js';
import { BillFollowUp } from '../customers/BillFollowUp.jsx';
import { CustomerSuggestions } from '../customers/CustomerSuggestions.jsx';
import { Card } from '../ui/Card.jsx';
import { Checkbox } from '../ui/Checkbox.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import { Textarea } from '../ui/Textarea.jsx';

const states = STATES.map(({ code, name }) => ({ value: code, label: `${name} (${code})` }));

export function CustomerFields({ draft, total, settings, errors, onChange }) {
  const { customer } = draft;
  const [open, setOpen] = useState(Boolean(customer.gstin || customer.address));
  const [delivery, setDelivery] = useState(Boolean(draft.delivery_state_code));
  const pick = (saved) => {
    onChange({ customer: saved });
    if (saved.gstin || saved.address) setOpen(true);
  };
  const isPending = draft.payment.status === PENDING;
  const isLarge = total >= LARGE_INVOICE;
  const isNeeded = isLarge || delivery || Boolean(customer.gstin);

  const field = (name, label, Control, props = {}) => (
    <FormField label={label} error={errors[`customer.${name}`]} required={name === 'phone' ? Boolean(draft.follow_up || needsPhoneToSend(draft)) : isNeeded && name !== 'gstin'}>
      {(control) => (
        <Control {...control} {...props} value={customer[name]}
          onChange={(event) => onChange({ customer: { ...customer, [name]: event.target.value } })} />
      )}
    </FormField>
  );

  return (
    <Card title="Customer">
      <div className="flex flex-col gap-4">
        {field('name', 'Name', Input, { maxLength: 100 })}
        {field('phone', 'Mobile number', Input, { inputMode: 'tel', maxLength: 10 })}
        <CustomerSuggestions customer={customer} onPick={pick} />
        {!customer.phone && <p className="text-sm text-muted">With a mobile number, the customer is saved in Customers.</p>}
        {isLarge && <p className="rounded-lg bg-warning-soft p-3 text-sm text-warning">For bills of ₹50,000 or more, the customer&apos;s name, address and state are needed.</p>}
        {!isNeeded && <Checkbox label="Add GSTIN or address" checked={open} onChange={(event) => setOpen(event.target.checked)} />}
        {(open || isNeeded) && (
          <>
            {field('gstin', 'GSTIN', Input, { maxLength: 15, className: 'uppercase' })}
            {field('address', 'Address', Textarea, { maxLength: 250 })}
            {field('state_code', 'State', Select, { options: states, placeholder: 'Choose a state' })}
          </>
        )}
        {settings.whatsapp_ready && !isPending && <Checkbox label="Send the invoice on WhatsApp" checked={isSendChosen(draft, settings)} onChange={(event) => onChange({ send_whatsapp: event.target.checked })} />}
        {settings.whatsapp_ready && settings.whatsapp_auto && isPending && <p className="text-sm text-muted">The invoice is sent on WhatsApp when the full amount is paid.</p>}
        <BillFollowUp followUp={draft.follow_up} errors={errors} onChange={(followUp) => onChange({ follow_up: followUp })} />
        <Checkbox label="Deliver to another state" checked={delivery} onChange={(event) => {
          setDelivery(event.target.checked);
          onChange({ delivery_state_code: '' });
        }} />
        {delivery && (
          <FormField label="Delivery state" required error={errors.delivery_state_code}>
            {(control) => (
              <Select {...control} placeholder="Choose a state" value={draft.delivery_state_code}
                options={states.filter((state) => state.value !== settings.state_code)}
                onChange={(event) => onChange({ delivery_state_code: event.target.value })} />
            )}
          </FormField>
        )}
      </div>
    </Card>
  );
}
