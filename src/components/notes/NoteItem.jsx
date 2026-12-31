import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useDeleteNote } from '../../hooks/useNotebooks.js';
import { ConfirmDialog } from '../ui/ConfirmDialog.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { NoteForm } from './NoteForm.jsx';

export function NoteItem({ notebook, note, onSaved, onDeleted }) {
  const [mode, setMode] = useState('read');
  const remove = useDeleteNote({ onDone: () => onDeleted(note._id) });
  if (mode === 'edit') {
    return <li className="py-3"><NoteForm notebook={notebook} note={note} onCancel={() => setMode('read')} onSaved={(saved) => { onSaved(saved); setMode('read'); }} /></li>;
  }
  return (
    <li className="flex items-start justify-between gap-2 py-2">
      <p className="min-w-0 pt-2 break-words whitespace-pre-wrap">{note.text}</p>
      <div className="flex shrink-0">
        <IconButton icon={Pencil} label="Change note" onClick={() => setMode('edit')} />
        <IconButton icon={Trash2} label="Delete note" tone="text-danger" onClick={() => setMode('delete')} />
      </div>
      {mode === 'delete' && (
        <ConfirmDialog title="Delete this note?" action="Delete note" loading={remove.isPending} onClose={() => setMode('read')}
          onConfirm={() => remove.mutate({ id: notebook._id, noteId: note._id, code: notebook.code })}>
          <p>It moves to the recycle bin, still encrypted. The owner can restore it there.</p>
        </ConfirmDialog>
      )}
    </li>
  );
}
