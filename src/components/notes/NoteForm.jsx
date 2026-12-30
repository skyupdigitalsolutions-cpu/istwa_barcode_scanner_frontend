import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { indianToday, noteSchema } from '#shared';
import { useSaveNote } from '../../hooks/useNotebooks.js';
import { Button } from '../ui/Button.jsx';
import { RegisteredField } from '../ui/fields.jsx';
import { Textarea } from '../ui/Textarea.jsx';

// For a new note, or for changing 'note'.
export function NoteForm({ notebook, note, onSaved, onCancel }) {
  const [schema] = useState(() => zodResolver(noteSchema));
  const form = useForm({ resolver: schema, defaultValues: { code: notebook.code, date: note?.date ?? indianToday(), text: note?.text ?? '' } });
  const save = useSaveNote({ setError: form.setError, onDone: (saved) => {
    onSaved(saved);
    form.reset({ code: notebook.code, date: saved.date, text: '' });
  } });
  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={form.handleSubmit((values) => save.mutate({ id: notebook._id, noteId: note?._id, ...values }))} className="flex flex-col gap-3">
        <div className="max-w-48"><RegisteredField name="date" label="Date" type="date" required /></div>
        <RegisteredField as={Textarea} name="text" label="Note" required rows={4} maxLength={5000} />
        <div className="flex gap-2">
          <Button type="submit" icon={Save} loading={save.isPending}>Save note</Button>
          {onCancel && <Button variant="secondary" onClick={onCancel}>Go back</Button>}
        </div>
      </form>
    </FormProvider>
  );
}
