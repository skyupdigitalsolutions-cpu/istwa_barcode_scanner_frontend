import { useState } from 'react';
import { Link2 } from 'lucide-react';
import { joinPhoneSchema } from '#shared';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';

export function PhoneCodeForm({ problem, connecting, onConnect }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);

  function submit(event) {
    event.preventDefault();
    const result = joinPhoneSchema.safeParse({ code });
    setError(result.success ? null : result.error.issues[0].message);
    if (result.success) onConnect(result.data.code);
  }

  return (
    <Card title="Connect to the computer">
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <p className="text-muted">On the computer, open New bill and click &quot;Use phone as scanner&quot;. Enter the code shown there.</p>
        {problem && <p role="alert" className="rounded-lg bg-danger-soft p-3 text-danger">{problem}</p>}
        <FormField label="Security code" required error={error}>
          {(field) => (
            <Input {...field} autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={code}
              onChange={(event) => { setCode(event.target.value); setError(null); }}
              className="min-h-14 text-center text-3xl font-semibold tracking-widest" />
          )}
        </FormField>
        <Button type="submit" icon={Link2} loading={connecting}>Connect</Button>
      </form>
    </Card>
  );
}
