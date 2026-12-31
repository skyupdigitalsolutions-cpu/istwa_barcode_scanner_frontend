import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { followUpSchema, indianToday } from '#shared';
import { useSaveFollowUp } from '../../hooks/useFollowUps.js';
import { createId } from '../../utils/createId.js';
import { Button } from '../ui/Button.jsx';
import { RegisteredField } from '../ui/fields.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Textarea } from '../ui/Textarea.jsx';

// 'owner' is { customer_id } or { invoice_id }: whom a new follow-up belongs to.
export function FollowUpDialog({ followUp, owner, onClose }) {
  const [newId] = useState(createId);
  const form = useForm({ resolver: zodResolver(followUpSchema), defaultValues: { date: followUp?.date ?? '', note: followUp?.note ?? '' } });
  const save = useSaveFollowUp({ setError: form.setError, onSaved: onClose });
  const submit = (values) => save.mutate(followUp ? { id: followUp._id, values } : { values: { id: newId, ...owner, ...values } });
  return (
    <Modal title={followUp ? 'Change follow-up' : 'Add follow-up'} onClose={onClose}>
      <FormProvider {...form}>
        <form noValidate className="flex flex-col gap-4" onSubmit={form.handleSubmit(submit)}>
          <RegisteredField name="date" label="Follow-up date" required type="date" min={indianToday()} />
          <RegisteredField as={Textarea} name="note" label="Note" maxLength={200} placeholder="Call about the blouse piece" />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Go back</Button>
            <Button type="submit" loading={save.isPending}>Save follow-up</Button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
