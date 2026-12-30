import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { FormProvider, useForm } from 'react-hook-form';
import { changePasswordSchema } from '#shared';
import { changePassword } from '../../api/auth.api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { showServerErrors } from '../../utils/showServerErrors.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { RegisteredField } from '../ui/fields.jsx';
import { PasswordInput } from '../ui/PasswordInput.jsx';

export function ChangePasswordForm() {
  const toast = useToast();
  const form = useForm({ resolver: zodResolver(changePasswordSchema),
    defaultValues: { current_password: '', new_password: '' } });
  const save = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      form.reset();
      toast.success('Password changed. Other devices are logged out.');
    },
    onError: (error) => {
      if (!showServerErrors(error, form.setError)) toast.error(error);
    },
  });
  return (
    <Card title="Change password">
      <FormProvider {...form}>
        <form noValidate className="flex flex-col gap-4" onSubmit={form.handleSubmit((values) => save.mutate(values))}>
          <RegisteredField as={PasswordInput} name="current_password" label="Current password" required autoComplete="current-password" />
          <RegisteredField as={PasswordInput} name="new_password" label="New password (at least 10 characters)" required autoComplete="new-password" />
          <div><Button type="submit" loading={save.isPending}>Change password</Button></div>
        </form>
      </FormProvider>
    </Card>
  );
}
