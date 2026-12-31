import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useDeleteNotebook } from '../../hooks/useNotebooks.js';
import { ConfirmDialog } from '../ui/ConfirmDialog.jsx';
import { FormField } from '../ui/FormField.jsx';
import { PasswordInput } from '../ui/PasswordInput.jsx';

export function DeleteNotebookDialog({ notebook, onClose }) {
  const { isOwner } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const remove = useDeleteNotebook({ onDone: onClose, setError: (_, { message }) => setError(message) });
  function confirm() {
    if (!isOwner && !code) return setError('Enter the security code');
    return remove.mutate({ id: notebook._id, code });
  }
  return (
    <ConfirmDialog title={`Delete ${notebook.name}?`} action="Delete notebook" loading={remove.isPending} onConfirm={confirm} onClose={onClose}>
      <p className="mb-4">The notebook and its notes move to the recycle bin, still encrypted. The owner can restore them there.</p>
      {isOwner ? <p className="text-sm text-muted">As the owner, you can delete a notebook without its code, but you cannot read it.</p> : (
        <FormField label="Security code" required error={error}>
          {(field) => <PasswordInput {...field} autoComplete="off" value={code} onChange={(event) => { setCode(event.target.value); setError(null); }} />}
        </FormField>
      )}
    </ConfirmDialog>
  );
}
