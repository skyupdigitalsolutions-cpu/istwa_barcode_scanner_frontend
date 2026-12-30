import { FileText } from 'lucide-react';
import { ButtonLink } from '../components/ui/ButtonLink.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function NotFoundPage() {
  return (
    <EmptyState icon={FileText} message="This page does not exist.">
      <ButtonLink to="/sarees">Go to sarees</ButtonLink>
    </EmptyState>
  );
}
