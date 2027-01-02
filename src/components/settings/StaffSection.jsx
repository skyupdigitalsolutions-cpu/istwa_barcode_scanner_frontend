import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { OWNER, resetPhoneOf } from '#shared';
import { useUsers } from '../../hooks/useUsers.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { DataList } from '../ui/DataList.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { QueryView } from '../ui/QueryView.jsx';
import { StaffDialog } from './StaffDialog.jsx';

const columns = [
  { header: 'Name', render: (user) => user.name },
  { header: 'Login', render: (user) => user.login },
  { header: 'Password code goes to', render: (user) => resetPhoneOf(user) ?? <span className="text-warning">No number</span> },
  { header: 'Role', render: (user) => (user.role === OWNER ? 'Owner' : 'Staff') },
  { header: 'Status', render: (user) => <Badge tone={user.active ? 'success' : 'warning'}>{user.active ? 'Active' : 'Blocked'}</Badge> },
];

export function StaffSection() {
  const users = useUsers();
  const [dialog, setDialog] = useState(null);
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Staff logins</h2>
        <Button variant="secondary" icon={Plus} onClick={() => setDialog({ user: null })}>Add login</Button>
      </div>
      <QueryView query={users}>
        {(rows) => (
          <DataList columns={columns} rows={rows} actions={(user) => (
            <IconButton icon={Pencil} label={`Edit ${user.name}`} onClick={() => setDialog({ user })} />
          )} />
        )}
      </QueryView>
      {dialog && <StaffDialog user={dialog.user} onClose={() => setDialog(null)} />}
    </section>
  );
}
