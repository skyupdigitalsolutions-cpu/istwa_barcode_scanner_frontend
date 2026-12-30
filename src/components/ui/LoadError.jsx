import { CircleAlert, RefreshCw } from 'lucide-react';
import { getErrorMessage } from '../../utils/getErrorMessage.js';
import { Button } from './Button.jsx';
import { EmptyState } from './EmptyState.jsx';

export function LoadError({ error, onRetry }) {
  return (
    <div role="alert">
      <EmptyState icon={CircleAlert} message={getErrorMessage(error)}>
        <Button variant="secondary" icon={RefreshCw} onClick={() => onRetry()}>Try again</Button>
      </EmptyState>
    </div>
  );
}
