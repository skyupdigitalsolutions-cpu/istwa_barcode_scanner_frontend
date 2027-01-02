import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';
import { createUserSchema, OWNER, STAFF, updateUserSchema } from '#shared';
import { useSaveUser } from '../../hooks/useUsers.js';
import { Button } from '../ui/Button.jsx';
import { Checkbox } from '../ui/Checkbox.jsx';
import { ControlledField, RegisteredField } from '../ui/fields.jsx';
import { Modal } from '../ui/Modal.jsx';
import { PasswordInput } from '../ui/PasswordInput.jsx';
import { Select } from '../ui/Select.jsx';

const roles = [{ value: STAFF, label: 'Staff' }, { value: OWNER, label: 'Owner' }];

export function StaffDialog({ user, onClose }) {
  const isNew = !user;
  const form = useForm({
    resolver: zodResolver(isNew ? createUserSchema : updateUserSchema),
    defaultValues: { name: user?.name ?? '', login: user?.login ?? '', phone: user?.phone ?? '', role: user?.role ?? STAFF, password: '',
      ...(user && { active: user.active }) },
  });
  const save = useSaveUser({ setError: form.setError, onSaved: onClose });

  return (
    <Modal title={isNew ? 'Add staff login' : `Edit ${user.name}`} onClose={onClose}>
      <FormProvider {...form}>
        <form noValidate className="flex flex-col gap-4" onSubmit={form.handleSubmit((values) => save.mutate({ id: user?._id, values }))}>
          <RegisteredField name="name" label="Name" required maxLength={100} />
          <RegisteredField name="login" label="Email or mobile number" required maxLength={100} />
          <RegisteredField name="phone" label="Mobile number (WhatsApp)" inputMode="tel" maxLength={10} hint="Gets the code for a forgotten password. Empty: the mobile number used as login gets it." />
          <RegisteredField as={PasswordInput} name="password" autoComplete="new-password" required={isNew}
            label={isNew ? 'Password (at least 10 characters)' : 'New password (leave empty to keep)'} />
          <ControlledField as={Select} name="role" label="Role" required options={roles} />
          {!isNew && <Checkbox label="Can log in" {...form.register('active')} />}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose}>Go back</Button>
            <Button type="submit" loading={save.isPending}>Save</Button>
          </div>
        </form>
      </FormProvider>
    </Modal>
  );
}
