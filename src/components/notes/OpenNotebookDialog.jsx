import { zodResolver } from '@hookform/resolvers/zod';
import { LockOpen } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { openNotebookSchema } from '#shared';
import { useOpenNotebook } from '../../hooks/useNotebooks.js';
import { Button } from '../ui/Button.jsx';
import { RegisteredField } from '../ui/fields.jsx';
import { Modal } from '../ui/Modal.jsx';
import { PasswordInput } from '../ui/PasswordInput.jsx';

export function OpenNotebookDialog({ notebook, onOpened, onClose }) {
  const form = useForm({ resolver: zodResolver(openNotebookSchema), defaultValues: { code: '' } });
  const open = useOpenNotebook({ setError: form.setError, onDone: (opened, { code }) => onOpened({ ...opened, code }) });
  return (
    <Modal title={`Open ${notebook.name}`} onClose={onClose}>
      <FormProvider {...form}>
        <form noValidate autoComplete="off" onSubmit={form.handleSubmit(({ code }) => open.mutate({ id: notebook._id, code }))} className="flex flex-col gap-4">
          <RegisteredField as={PasswordInput} name="code" label="Security code" required autoFocus autoComplete="off" maxLength={100} />
          <Button type="submit" icon={LockOpen} loading={open.isPending}>Open notebook</Button>
        </form>
      </FormProvider>
    </Modal>
  );
}
