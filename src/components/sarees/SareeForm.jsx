import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Printer, Save } from 'lucide-react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { BARCODE_PREFIX, fabricCode, formatRupees, mrpFor, newSareeSchema, sareeSchema, sellingPriceFor } from '#shared';
import { useSaveSaree } from '../../hooks/useSaveSaree.js';
import { photoUrl } from '../../utils/photoUrl.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { ControlledField, RegisteredField } from '../ui/fields.jsx';
import { FormField } from '../ui/FormField.jsx';
import { MoneyInput } from '../ui/MoneyInput.jsx';
import { PhotoUpload } from '../ui/PhotoUpload.jsx';

const toNumber = { setValueAs: (value) => (value === '' ? undefined : Number(value)) };

// The barcode of a saved saree never changes, because its stickers are already printed.
function FabricField({ isNew }) {
  const code = fabricCode(useWatch({ name: 'fabric' }));
  return <RegisteredField name="fabric" label="Fabric" required maxLength={50} placeholder="Add fabric, e.g. Silk"
    hint={isNew ? `Barcode will start with ${BARCODE_PREFIX}-${code ?? 'SIL'}` : undefined} />;
}

// The selling price is worked out from the purchase price and the margin in Settings. Nobody types it.
// A saved saree keeps its price while its purchase price stays the same, because its stickers are printed.
function PriceFields({ saree, rules, gstAdded }) {
  const cost = useWatch({ name: 'purchase_price' });
  const isUnchanged = saree && (cost ?? null) === (saree.purchase_price ?? null);
  const selling = isUnchanged ? saree.price : sellingPriceFor(cost, rules);
  const hint = selling === null && cost ? 'No margin is set for this purchase price. Add it in Settings.' : 'Worked out from your margin in Settings';
  const mrp = isUnchanged && saree.mrp_auto && saree.mrp ? saree.mrp : mrpFor(cost, selling, rules);
  return (
    <>
      <ControlledField as={MoneyInput} name="purchase_price" label="Purchase price" placeholder="Add purchase price" required={!saree || saree.purchase_price !== null} />
      <FormField label={`Selling price (${gstAdded ? 'without' : 'with'} GST)`} hint={hint}>
        {(field) => <MoneyInput {...field} value={selling ?? undefined} disabled onChange={() => {}} />}
      </FormField>
      <ControlledField as={MoneyInput} name="mrp" label="MRP"
        hint={mrp ? `Leave empty for ${formatRupees(mrp)}, from your margin in Settings` : undefined} />
    </>
  );
}

const toFormValues = (saree) => ({
  name: saree?.name ?? '', sku: saree?.sku ?? '', purchase_price: saree?.purchase_price ?? undefined, mrp: saree?.mrp_auto ? undefined : saree?.mrp ?? undefined,
  hsn: saree?.hsn ?? '', region: saree?.region ?? '', fabric: saree?.fabric ?? '', colour: saree?.colour ?? '',
  ...(!saree && { stock: '' }),
});

export function SareeForm({ saree, marginRules, gstAdded, onSaved }) {
  const [photo, setPhoto] = useState(null);
  const [photoError, setPhotoError] = useState(null);
  const form = useForm({ resolver: zodResolver(saree ? sareeSchema : newSareeSchema), defaultValues: toFormValues(saree) });
  const save = useSaveSaree({ setError: form.setError, onSaved });
  const submit = (andPrint) => form.handleSubmit((values) => save.mutate({ id: saree?._id, values, photo, andPrint }));

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={submit(false)} className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <RegisteredField name="name" label="Saree name" required maxLength={100} placeholder="Add saree name, e.g. Kanchipuram Silk" />
            </div>
            <PriceFields saree={saree} rules={marginRules} gstAdded={gstAdded} />
            <RegisteredField name="hsn" label="HSN code" inputMode="numeric" maxLength={8} />
            <FabricField isNew={!saree} />
            <RegisteredField name="region" label="Region" required maxLength={50} placeholder="Add region, e.g. Gadwal" hint="Printed on the sticker, above the saree name" />
            <RegisteredField name="colour" label="Colour" maxLength={50} />
            {!saree && <RegisteredField name="stock" label="Stock (pieces)" required placeholder="Add pieces, e.g. 10" rules={toNumber} inputMode="numeric" maxLength={6} />}
            <RegisteredField name="sku" label="Design code" maxLength={30} />
          </div>
        </Card>
        <div className="flex flex-col gap-5">
          <Card>
            <PhotoUpload label="Photo" file={photo} error={photoError} onSelect={setPhoto} onError={setPhotoError}
              currentUrl={saree?.photo_key && photoUrl(saree.photo_key)} />
          </Card>
          <div className="flex flex-col gap-2">
            <Button type="submit" icon={Save} loading={save.isPending}>Save</Button>
            <Button variant="secondary" icon={Printer} disabled={save.isPending} onClick={submit(true)}>Save and print sticker</Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
