import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { createNotebookSchema, MIN_CODE } from '#shared';
import { useCreateNotebook } from '../../hooks/useNotebooks.js';
import { Button } from '../ui/Button.jsx';
import { RegisteredField } from '../ui/fields.jsx';
import { Modal } from '../ui/Modal.jsx';
import { PasswordInput } from '../ui/PasswordInput.jsx';

export function CreateNotebookDialog({ onCreated, onClose }) {
  const form = useForm({ resolver: zodResolver(createNotebookSchema), defaultValues: { name: '', code: '' } });
  const create = useCreateNotebook({ setError: form.setError, onDone: (notebook, { code }) => onCreated({ ...notebook, code, notes: [] }) });
  return (
    <Modal title="New notebook" onClose={onClose}>
      <FormProvider {...form}>
        <form noValidate autoComplete="off" onSubmit={form.handleSubmit((values) => create.mutate(values))} className="flex flex-col gap-4">
          <RegisteredField name="name" label="Name" required maxLength={60} placeholder="Your name, or what it is about" />
          <RegisteredField as={PasswordInput} name="code" label="Security code" required autoComplete="new-password" maxLength={100}
            hint={`At least ${MIN_CODE} letters or numbers. A longer code is safer.`} />
          <p className="rounded-lg bg-warning-soft p-3 text-sm text-warning">
            Write this code down in a safe place. Everything in the notebook is encrypted with it. If the code is forgotten, nobody can open the notes, not even the owner.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Go back</Button>
            <Button type="submit" loading={create.isPending}>Create notebook</Button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
