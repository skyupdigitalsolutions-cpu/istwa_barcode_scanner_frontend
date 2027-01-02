import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { LogIn } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router';
import { loginSchema } from '#shared';
import { login } from '../api/auth.api.js';
import { LoginLayout } from '../components/layout/LoginLayout.jsx';
import { Button } from '../components/ui/Button.jsx';
import { ErrorNote } from '../components/ui/ErrorNote.jsx';
import { RegisteredField } from '../components/ui/fields.jsx';
import { PasswordInput } from '../components/ui/PasswordInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export function LoginPage() {
  const { user, setUser } = useAuth();
  const { state } = useLocation();
  const form = useForm({ resolver: zodResolver(loginSchema), defaultValues: { login: state?.login ?? '', password: '' } });
  const signIn = useMutation({ mutationFn: login, onSuccess: setUser });

  if (user) return <Navigate to={state?.from ?? '/sarees'} replace />;
  return (
    <LoginLayout>
      <FormProvider {...form}>
        <form noValidate className="flex flex-col gap-4" onSubmit={form.handleSubmit((values) => signIn.mutate(values))}>
          <h1 className="text-2xl font-semibold">Log in</h1>
          <ErrorNote error={signIn.error} />
          <RegisteredField name="login" label="Email or mobile number" autoComplete="username" autoCapitalize="none" autoFocus />
          <RegisteredField as={PasswordInput} name="password" label="Password" autoComplete="current-password" />
          <Button type="submit" icon={LogIn} loading={signIn.isPending}>Log in</Button>
          <Link to="/forgot-password" className="inline-flex min-h-11 items-center self-center font-medium text-brand-600 underline">Forgot password?</Link>
        </form>
      </FormProvider>
    </LoginLayout>
  );
}
