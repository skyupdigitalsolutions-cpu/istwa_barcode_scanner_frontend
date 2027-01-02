import { useFormContext, useWatch } from 'react-hook-form';
import { needsRegion } from '../../utils/receiptForm.js';
import { FillForAll } from './FillForAll.jsx';

// Receipts do not name the region, but every saree needs one. Empty ones can be set together.
export function RegionForAll() {
  const { setValue, getValues } = useFormContext();
  const count = useWatch({ name: 'rows' }).filter(needsRegion).length;
  if (count === 0) return null;
  const fill = (region) => getValues('rows').forEach((row, index) =>
    needsRegion(row) && setValue(`rows.${index}.region`, region, { shouldValidate: true }));
  return (
    <FillForAll isReady={(value) => value.trim() !== ''} onFill={fill} placeholder="Add region, e.g. Gadwal" label={`Same region for ${count === 1 ? 'it' : `these ${count}`}`}
      text={`Add the region of ${count} ${count === 1 ? 'saree' : 'sarees'}. It is printed on the sticker, above the saree name.`} />
  );
}
