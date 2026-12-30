import { Settings } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { ButtonLink } from '../ui/ButtonLink.jsx';
import { EmptyState } from '../ui/EmptyState.jsx';

export function SettingsNotice() {
  const { isOwner } = useAuth();
  return (
    <EmptyState icon={Settings} message={isOwner
      ? 'Fill in the shop name, address and GSTIN before making the first bill.'
      : 'The owner must fill in the shop settings before bills can be made.'}>
      {isOwner && <ButtonLink to="/settings">Open settings</ButtonLink>}
    </EmptyState>
  );
}
