import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { DEFAULT_SETTINGS, settingsSchema, STATES } from '#shared';
import { useSaveSettings } from '../../hooks/useSettings.js';
import { photoUrl } from '../../utils/photoUrl.js';
import { LABEL_SIZE_OPTIONS } from '../labels/labelSizes.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { CheckboxField, ControlledField, RegisteredField } from '../ui/fields.jsx';
import { HundredthsInput } from '../ui/HundredthsInput.jsx';
import { PhotoUpload } from '../ui/PhotoUpload.jsx';
import { Select } from '../ui/Select.jsx';
import { Textarea } from '../ui/Textarea.jsx';
import { WholeNumberInput } from '../ui/WholeNumberInput.jsx';
import { DefaultGstField } from './DefaultGstField.jsx';
import { GstRatesField } from './GstRatesField.jsx';
import { MarginRulesField } from './MarginRulesField.jsx';

const states = STATES.map(({ code, name }) => ({ value: code, label: `${name} (${code})` }));
const papers = [{ value: 'a4', label: 'A4 page' }, { value: 'receipt', label: '80 mm receipt' }];

function toFormValues(settings) {
  const { logo_key: _logo, signature_key: _signature, ...fields } = DEFAULT_SETTINGS;
  return Object.fromEntries(Object.keys(fields).map((key) => [key, settings[key] ?? (key === 'low_stock_limit' ? undefined : '')]));
}

export function ShopSettingsForm({ settings }) {
  const [logo, setLogo] = useState(null);
  const [logoError, setLogoError] = useState(null);
  const [signature, setSignature] = useState(null);
  const [signatureError, setSignatureError] = useState(null);
  const form = useForm({ resolver: zodResolver(settingsSchema), defaultValues: toFormValues(settings) });
  const save = useSaveSettings({ setError: form.setError });

  return (
    <FormProvider {...form}>
      <form noValidate className="flex flex-col gap-5"
        onSubmit={form.handleSubmit((values) => save.mutate({ values, logo, signature }, { onSuccess: () => { setLogo(null); setSignature(null); } }))}>
        <Card title="Shop">
          <div className="grid gap-4 md:grid-cols-2">
            <RegisteredField name="name" label="Shop name" required maxLength={100} />
            <RegisteredField name="phone" label="Mobile number" inputMode="tel" maxLength={10} />
            <RegisteredField name="website" label="Website" inputMode="url" maxLength={100} placeholder="www.istwa.in" />
            <RegisteredField name="email" label="Email" inputMode="email" maxLength={100} />
            <RegisteredField name="gstin" label="GSTIN" required maxLength={15} className="uppercase" />
            <RegisteredField as={Select} name="state_code" label="State" required options={states} placeholder="Choose a state" />
            <RegisteredField as={Textarea} name="address" label="Address" required maxLength={250} />
            <PhotoUpload label="Logo" file={logo} error={logoError} onSelect={setLogo} onError={setLogoError}
              currentUrl={settings.logo_key && photoUrl(settings.logo_key)} />
            <PhotoUpload whole label="Signature on A4 invoices" hint="A photo of the signature on white paper. The paper is removed when you save."
              file={signature} error={signatureError} onSelect={setSignature} onError={setSignatureError}
              currentUrl={settings.signature_key && photoUrl(settings.signature_key)} />
          </div>
        </Card>
        <Card title="Billing and labels">
          <div className="grid gap-4 md:grid-cols-2">
            <GstRatesField />
            <DefaultGstField />
            <ControlledField as={HundredthsInput} name="max_discount_bp" label="Highest discount (%)" required />
            <RegisteredField name="invoice_prefix" label="Invoice number starts with" required maxLength={4} className="uppercase" hint="Example: IST/2026-27/001" />
            <RegisteredField as={Select} name="invoice_paper" label="Invoice paper" options={papers} />
            <RegisteredField as={Select} name="label_size" label="Sticker size" options={LABEL_SIZE_OPTIONS} />
            <ControlledField as={WholeNumberInput} name="low_stock_limit" label="Stock alert: pieces left" hint="The bell shows sarees with this many pieces or fewer. Leave empty for no alerts." />
            <CheckboxField name="gst_added" label="Add GST on top of the selling price" />
            <CheckboxField name="round_off" label="Round off bills to a whole rupee" />
          </div>
        </Card>
        <Card title="Margins for the selling price"><MarginRulesField /></Card>
        <div><Button type="submit" icon={Save} loading={save.isPending}>Save settings</Button></div>
      </form>
    </FormProvider>
  );
}
