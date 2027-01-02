import { useFormContext, useWatch } from 'react-hook-form';
import { fabricCode } from '#shared';
import { mustCheckFabric } from '../../utils/receiptForm.js';
import { FillForAll } from './FillForAll.jsx';

// Receipts often do not name the fabric, but the barcode needs it. Empty and guessed ones can be set together.
export function FabricForAll() {
  const { setValue, getValues } = useFormContext();
  const count = useWatch({ name: 'rows' }).filter(mustCheckFabric).length;
  if (count === 0) return null;
  const fill = (fabric) => getValues('rows').forEach((row, index) =>
    mustCheckFabric(row) && setValue(`rows.${index}.fabric`, fabric, { shouldValidate: true }));
  return (
    <FillForAll isReady={(value) => Boolean(fabricCode(value))} onFill={fill} placeholder="Add fabric, e.g. Silk" label={`Same fabric for ${count === 1 ? 'it' : `these ${count}`}`}
      text={`The receipt does not name the fabric of ${count} ${count === 1 ? 'saree' : 'sarees'}. Please check what is filled in: the barcode uses it, for example IST-SIL-001 for silk, and does not change later.`} />
  );
}
