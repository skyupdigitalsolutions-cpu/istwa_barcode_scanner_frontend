import { useState } from 'react';
import { Lock } from 'lucide-react';
import { useIdle } from '../../hooks/useIdle.js';
import { formatDate } from '../../utils/formatDate.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';
import { PageHeader } from '../ui/PageHeader.jsx';
import { NoteForm } from './NoteForm.jsx';
import { NoteItem } from './NoteItem.jsx';

const IDLE_MINUTES = 5;
const newestFirst = (a, b) => b.date.localeCompare(a.date) || b._id.localeCompare(a._id);

// The code and the notes are only in this component, so closing it or leaving the page locks the notebook.
export function OpenNotebook({ notebook, onClose }) {
  const [notes, setNotes] = useState(notebook.notes);
  const [day, setDay] = useState('');
  useIdle(IDLE_MINUTES, () => onClose('idle'));

  const save = (note) => setNotes((now) => [...now.filter((item) => item._id !== note._id), note].sort(newestFirst));
  const remove = (id) => setNotes((now) => now.filter((item) => item._id !== id));
  const shown = day ? notes.filter((note) => note.date === day) : notes;
  const days = [...new Set(shown.map((note) => note.date))];

  return (
    <>
      <PageHeader title={notebook.name} onBack={onClose}><Button icon={Lock} onClick={() => onClose()}>Close and lock</Button></PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-5">
        <Card title="Add a note" className="lg:col-span-2"><NoteForm notebook={notebook} onSaved={save} /></Card>
        <div className="flex flex-col gap-4 lg:col-span-3">
          <div className="flex items-end gap-2">
            <div className="w-48"><FormField label="Show one date">{(field) => <Input {...field} type="date" value={day} onChange={(event) => setDay(event.target.value)} />}</FormField></div>
            {day && <Button variant="secondary" onClick={() => setDay('')}>Show all</Button>}
          </div>
          {days.length === 0 && <p className="text-muted">{day ? 'No notes on this date.' : 'No notes yet. Write the first one.'}</p>}
          {days.map((date) => (
            <Card key={date} title={formatDate(date)}>
              <ul className="divide-y divide-line">
                {shown.filter((note) => note.date === date).map((note) => <NoteItem key={note._id} notebook={notebook} note={note} onSaved={save} onDeleted={remove} />)}
              </ul>
            </Card>
          ))}
        </div>
      </div>
      <p className="mt-5 text-sm text-muted">The notebook locks itself after {IDLE_MINUTES} minutes without use.</p>
    </>
  );
}
