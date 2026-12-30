import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { CircleAlert, LogIn } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { Navigate, useLocation } from 'react-router';
import { loginSchema } from '#shared';
import { login } from '../api/auth.api.js';
import { Button } from '../components/ui/Button.jsx';
import { RegisteredField } from '../components/ui/fields.jsx';
import { PasswordInput } from '../components/ui/PasswordInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../utils/getErrorMessage.js';

export function LoginPage() {
  const { user, setUser } = useAuth();
  const { state } = useLocation();
  const form = useForm({ resolver: zodResolver(loginSchema), defaultValues: { login: '', password: '' } });
  const signIn = useMutation({ mutationFn: login, onSuccess: setUser });

  if (user) return <Navigate to={state?.from ?? '/sarees'} replace />;
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <div className="border-b-8 border-double border-zari bg-brand-900 px-6 py-10 text-white lg:flex lg:w-1/2 lg:items-end lg:border-r-8 lg:border-b-0 lg:p-14">
        <p className="text-4xl font-semibold lg:text-6xl">ISTWA<br /><span className="text-zari">Saree</span></p>
      </div>
      <main className="grid flex-1 place-items-start px-6 py-8 lg:place-items-center">
        <FormProvider {...form}>
          <form noValidate className="flex w-full max-w-sm flex-col gap-4 justify-self-center" onSubmit={form.handleSubmit((values) => signIn.mutate(values))}>
            <h1 className="text-2xl font-semibold">Log in</h1>
            {signIn.isError && (
              <p role="alert" className="flex gap-2 rounded-lg bg-danger-soft p-3 text-danger">
                <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />{getErrorMessage(signIn.error)}
              </p>
            )}
            <RegisteredField name="login" label="Email or mobile number" autoComplete="username" autoCapitalize="none" autoFocus />
            <RegisteredField as={PasswordInput} name="password" label="Password" autoComplete="current-password" />
            <Button type="submit" icon={LogIn} loading={signIn.isPending}>Log in</Button>
          </form>
        </FormProvider>
      </main>
    </div>
  );
}
