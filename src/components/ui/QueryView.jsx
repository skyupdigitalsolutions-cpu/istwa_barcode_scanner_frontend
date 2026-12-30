import { LoadError } from './LoadError.jsx';
import { Skeleton } from './Skeleton.jsx';

// Shows loading, error or content for any query, so every page behaves the same way.
export function QueryView({ query, children }) {
  if (query.isPending) return <Skeleton />;
  if (query.isError && !query.data) return <LoadError error={query.error} onRetry={query.refetch} />;
  return children(query.data);
}
