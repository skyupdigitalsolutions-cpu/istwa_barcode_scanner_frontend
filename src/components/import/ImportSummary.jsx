import { CircleCheck } from 'lucide-react';
import { Card } from '../ui/Card.jsx';

export function ImportSummary({ results, nameOf, children }) {
  const withStatus = (status) => results.filter((result) => result.status === status);
  const existing = withStatus('existing').length;
  const problems = withStatus('problem');
  return (
    <Card className="mb-5">
      <p className="flex items-center gap-2 text-lg font-semibold">
        <CircleCheck aria-hidden className="size-6 text-success" /> {withStatus('added').length} added
      </p>
      {existing > 0 && <p className="mt-2 text-muted">{existing} were already imported earlier, so they were not added again.</p>}
      {problems.length > 0 && (
        <div className="mt-4 rounded-lg bg-danger-soft p-3 text-danger">
          <p className="font-medium">{problems.length} could not be added:</p>
          <ul className="mt-1 list-disc pl-5">
            {problems.map((row) => <li key={row.number}>Row {row.number}, {nameOf(row)}: {row.message}</li>)}
          </ul>
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-2">{children}</div>
    </Card>
  );
}
