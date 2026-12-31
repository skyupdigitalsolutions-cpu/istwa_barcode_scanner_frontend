import { Tags } from 'lucide-react';
import { useWatch } from 'react-hook-form';
import { useFillMrp } from '../../hooks/useSarees.js';
import { useSettings } from '../../hooks/useSettings.js';
import { Button } from '../ui/Button.jsx';

const toText = (rules = []) => JSON.stringify(rules.map(({ from, to, type, value, mrp_type: mrpType, mrp_value: mrp }) => [from, to ?? null, type, value, mrpType, mrp ?? null]));

// Sarees saved before the MRP was set up have none. This works with the saved settings, so changes must be saved first.
export function FillMrp() {
  const { data: saved } = useSettings();
  const rules = useWatch({ name: 'margin_rules' });
  const fill = useFillMrp();
  if (!rules?.some((rule) => Number.isInteger(rule.mrp_value))) return null;
  const isChanged = toText(rules) !== toText(saved?.margin_rules);
  return (
    <div className="flex flex-col items-start gap-2 border-t border-line pt-4">
      <Button variant="secondary" icon={Tags} disabled={isChanged} loading={fill.isPending} onClick={() => fill.mutate()}>Add MRP to saved sarees</Button>
      <p className="text-sm text-muted">{isChanged ? 'Save the settings first. ' : ''}Only sarees without an MRP get one. Print their stickers again after that.</p>
    </div>
  );
}
