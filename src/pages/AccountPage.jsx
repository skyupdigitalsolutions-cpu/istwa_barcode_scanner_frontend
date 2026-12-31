import { LogOut, Settings } from 'lucide-react';
import { ChangePasswordForm } from '../components/settings/ChangePasswordForm.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ButtonLink } from '../components/ui/ButtonLink.jsx';
import { Card } from '../components/ui/Card.jsx';
import { allowedItems, moreItems } from '../components/layout/navItems.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDateTime } from '../utils/formatDate.js';

export function AccountPage() {
  const { user, isOwner, signOut } = useAuth();
  return (
    <>
      <PageHeader title="Account" />
      <nav aria-label="More" className="mb-5 grid grid-cols-2 gap-3 md:hidden">
        {allowedItems(moreItems, isOwner).map(({ to, label, icon }) => <ButtonLink key={to} to={to} variant="secondary" icon={icon} className="min-h-16">{label}</ButtonLink>)}
      </nav>
      <div className="grid items-start gap-5 md:grid-cols-2">
        <Card>
          <p className="text-lg font-semibold">{user.name}</p>
          <p className="break-words text-muted">{user.login}, {isOwner ? 'owner' : 'staff'}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {isOwner && <ButtonLink to="/settings" variant="secondary" icon={Settings}>Shop settings</ButtonLink>}
            <Button variant="secondary" icon={LogOut} onClick={signOut}>Log out</Button>
          </div>
        </Card>
        <ChangePasswordForm />
      </div>
      <p className="mt-5 text-sm text-muted">Website version: {formatDateTime(import.meta.env.VITE_BUILT_AT)}</p>
    </>
  );
}
