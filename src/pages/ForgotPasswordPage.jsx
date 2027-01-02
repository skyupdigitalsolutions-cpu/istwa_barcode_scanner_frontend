import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { KeyRound, MessageCircle } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { forgotPasswordSchema, resetPasswordSchema } from '#shared';
import { requestResetCode, resetPassword } from '../api/auth.api.js';
import { LoginLayout } from '../components/layout/LoginLayout.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ErrorNote } from '../components/ui/ErrorNote.jsx';
import { RegisteredField } from '../components/ui/fields.jsx';
import { PasswordInput } from '../components/ui/PasswordInput.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useSecondsLeft } from '../hooks/useSecondsLeft.js';
import { showServerErrors } from '../utils/showServerErrors.js';

function AskForCode({ onSent }) {
  const form = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { login: '' } });
  const send = useMutation({ mutationFn: requestResetCode, onSuccess: (_, { login }) => onSent(login) });
  return (
    <FormProvider {...form}>
      <form noValidate className="flex flex-col gap-4" onSubmit={form.handleSubmit((values) => send.mutate(values))}>
        <p className="text-muted">Enter your login. We send a code to its WhatsApp number.</p>
        <ErrorNote error={send.error} />
        <RegisteredField name="login" label="Email or mobile number" autoComplete="username" autoCapitalize="none" autoFocus />
        <Button type="submit" icon={MessageCircle} loading={send.isPending}>Send code on WhatsApp</Button>
      </form>
    </FormProvider>
  );
}

function SetPassword({ login, onOtherLogin }) {
  const toast = useToast();
  const navigate = useNavigate();
  const [left, waitAgain] = useSecondsLeft(60);
  const [wasSentAgain, setSentAgain] = useState(false);
  const form = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { login, code: '', new_password: '' } });
  const save = useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      toast.success('Your new password is saved. Log in with it now.');
      navigate('/login', { replace: true, state: { login } });
    },
    onError: (error) => showServerErrors(error, form.setError),
  });
  const again = useMutation({ mutationFn: requestResetCode, onSuccess: () => { waitAgain(); setSentAgain(true); } });
  const hasFieldError = save.error?.response?.data?.fields?.length > 0;
  return (
    <FormProvider {...form}>
      <form noValidate className="flex flex-col gap-4" onSubmit={form.handleSubmit((values) => save.mutate(values))}>
        <p role="status" className="rounded-lg bg-success-soft p-3 text-sm text-success">
          {wasSentAgain ? 'A new code is on its way. Only the newest one works.' : <>If <strong className="break-words">{login}</strong> has a WhatsApp number in this app, the code arrives in a minute. It is valid for 10 minutes.</>}
        </p>
        <ErrorNote error={again.error ?? (hasFieldError ? null : save.error)} />
        <RegisteredField name="code" label="Code from WhatsApp" required inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus />
        <RegisteredField as={PasswordInput} name="new_password" label="New password (at least 10 characters)" required autoComplete="new-password" />
        <Button type="submit" icon={KeyRound} loading={save.isPending}>Save new password</Button>
        <Button variant="secondary" disabled={left > 0} loading={again.isPending} onClick={() => again.mutate({ login })}>{left > 0 ? `Send again in ${left} s` : 'Send the code again'}</Button>
        <Button variant="secondary" onClick={onOtherLogin}>Use another login</Button>
        <p className="text-sm text-muted">No code? Ask the owner to set a new password for you in Settings, under Staff logins.</p>
      </form>
    </FormProvider>
  );
}

export function ForgotPasswordPage() {
  const [login, setLogin] = useState(null);
  return (
    <LoginLayout>
      <h1 className="mb-4 text-2xl font-semibold">Forgot password</h1>
      {login ? <SetPassword login={login} onOtherLogin={() => setLogin(null)} /> : <AskForCode onSent={setLogin} />}
      <Link to="/login" className="mt-4 flex min-h-11 items-center justify-center font-medium text-brand-600 underline">Back to log in</Link>
    </LoginLayout>
  );
}
