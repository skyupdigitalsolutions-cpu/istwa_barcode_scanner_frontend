import { Printer, Upload } from 'lucide-react';
import { formatRupees } from '#shared';
import { Button } from '../ui/Button.jsx';
import { ButtonLink } from '../ui/ButtonLink.jsx';
import { Card } from '../ui/Card.jsx';
import { IconLink } from '../ui/IconLink.jsx';
import { ImportSummary } from './ImportSummary.jsx';

export function PurchaseImportResult({ results, onAgain }) {
  // A saree can be in more than one row. Its last price counts.
  const repriced = [...new Map(results.filter((row) => row.status === 'added' && row.purchase.new_selling_price)
    .map(({ purchase }) => [purchase.saree_id, purchase])).values()];
  return (
    <>
    <ImportSummary results={results} nameOf={(row) => row.values.code}>
      <ButtonLink to="/purchases">Go to purchases</ButtonLink>
      <Button variant="secondary" icon={Upload} onClick={onAgain}>Import another file</Button>
    </ImportSummary>
    {repriced.length > 0 && (
      <Card title="New selling prices">
        <p className="text-muted">The purchase price changed, so please print new stickers for these sarees.</p>
        <ul className="mt-2 divide-y divide-line">
          {repriced.map((purchase) => (
            <li key={purchase.saree_id} className="flex items-center justify-between gap-3 py-1">
              <span className="break-words">{purchase.name}: {formatRupees(purchase.old_selling_price)} to <strong>{formatRupees(purchase.new_selling_price)}</strong></span>
              <IconLink icon={Printer} label={`Print stickers for ${purchase.name}`} to={`/labels?saree=${purchase.saree_id}`} />
            </li>
          ))}
        </ul>
      </Card>
    )}
    </>
  );
}
