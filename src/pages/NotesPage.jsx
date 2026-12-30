import { useState } from 'react';
import { BookLock, Plus, Trash2 } from 'lucide-react';
import { CreateNotebookDialog } from '../components/notes/CreateNotebookDialog.jsx';
import { DeleteNotebookDialog } from '../components/notes/DeleteNotebookDialog.jsx';
import { OpenNotebook } from '../components/notes/OpenNotebook.jsx';
import { OpenNotebookDialog } from '../components/notes/OpenNotebookDialog.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { IconButton } from '../components/ui/IconButton.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useNotebooks } from '../hooks/useNotebooks.js';
import { formatDate } from '../utils/formatDate.js';

export function NotesPage() {
  const toast = useToast();
  const notebooks = useNotebooks();
  const [dialog, setDialog] = useState(null);
  const [opened, setOpened] = useState(null);
  const close = () => setDialog(null);
  const show = (notebook) => {
    setDialog(null);
    setOpened(notebook);
  };
  const lock = (reason) => {
    setOpened(null);
    toast.success(reason === 'idle' ? 'The notebook was locked because it was not used' : 'Notebook locked');
  };

  if (opened) return <OpenNotebook key={opened._id} notebook={opened} onClose={lock} />;
  return (
    <>
      <PageHeader title="Notes"><Button icon={Plus} onClick={() => setDialog({ type: 'create' })}>New notebook</Button></PageHeader>
      <QueryView query={notebooks}>
        {(rows) => (rows.length === 0
          ? <EmptyState icon={BookLock} message="No notebooks yet. Each notebook has its own security code and is stored encrypted." />
          : (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((notebook) => (
                <li key={notebook._id} className="flex items-center rounded-xl border border-line border-l-brand-600 border-l-8 bg-surface pr-2">
                  <button type="button" onClick={() => setDialog({ type: 'open', notebook })}
                    className="flex min-h-24 min-w-0 flex-1 items-center gap-3 p-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600">
                    <BookLock aria-hidden className="size-7 shrink-0 text-brand-600" />
                    <span className="min-w-0">
                      <span className="block font-medium break-words">{notebook.name}</span>
                      <span className="text-sm text-muted">{notebook.created_by_name}, {formatDate(notebook.created_at)}</span>
                    </span>
                  </button>
                  <IconButton icon={Trash2} label={`Delete ${notebook.name}`} tone="text-danger" onClick={() => setDialog({ type: 'delete', notebook })} />
                </li>
              ))}
            </ul>
          ))}
      </QueryView>
      {dialog?.type === 'create' && <CreateNotebookDialog onCreated={show} onClose={close} />}
      {dialog?.type === 'open' && <OpenNotebookDialog notebook={dialog.notebook} onOpened={show} onClose={close} />}
      {dialog?.type === 'delete' && <DeleteNotebookDialog notebook={dialog.notebook} onClose={close} />}
    </>
  );
}
