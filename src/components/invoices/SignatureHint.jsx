import { PenLine } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { ButtonLink } from '../ui/ButtonLink.jsx';

// Shown to the owner until the shop has a signature. It is never printed.
export function SignatureHint({ invoice, settings }) {
  const { isOwner } = useAuth();
  if (!isOwner || settings.signature_key || invoice.shop.signature_key) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-warning-soft p-3 text-warning print:hidden">
      <p>This invoice has no signature yet.</p>
      <ButtonLink to="/settings" variant="secondary" icon={PenLine}>Add signature</ButtonLink>
    </div>
  );
}
