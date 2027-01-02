import { STATES } from '#shared';
import { ControlledField, RegisteredField } from '../ui/fields.jsx';
import { Select } from '../ui/Select.jsx';
import { Textarea } from '../ui/Textarea.jsx';

const states = STATES.map(({ code, name }) => ({ value: code, label: `${name} (${code})` }));

export function CustomerFormFields({ addressRequired }) {
  return (
    <>
      <RegisteredField name="name" label="Name" required maxLength={100} />
      <RegisteredField name="phone" label="Mobile number" required inputMode="tel" maxLength={10} />
      <RegisteredField name="gstin" label="GSTIN" maxLength={15} className="uppercase" />
      <RegisteredField as={Textarea} name="address" label="Address" required={addressRequired} maxLength={250} />
      <ControlledField as={Select} name="state_code" label="State" required={addressRequired} options={states} placeholder="Choose a state" />
    </>
  );
}
