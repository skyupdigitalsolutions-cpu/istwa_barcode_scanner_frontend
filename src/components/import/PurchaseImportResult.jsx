import { Upload } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { ButtonLink } from '../ui/ButtonLink.jsx';
import { ImportSummary } from './ImportSummary.jsx';

export function PurchaseImportResult({ results, onAgain }) {
  return (
    <ImportSummary results={results} nameOf={(row) => row.values.code}>
      <ButtonLink to="/purchases">Go to purchases</ButtonLink>
      <Button variant="secondary" icon={Upload} onClick={onAgain}>Import another file</Button>
    </ImportSummary>
  );
}
