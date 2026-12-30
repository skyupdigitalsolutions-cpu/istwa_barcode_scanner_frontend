import { Controller, get, useFormContext } from 'react-hook-form';
import { Checkbox } from './Checkbox.jsx';
import { FormField } from './FormField.jsx';
import { Input } from './Input.jsx';

// Form fields already connected to react-hook-form, with their label and error message.
export function RegisteredField({ as: Control = Input, name, label, required, hint, rules, ...props }) {
  const { register, formState: { errors } } = useFormContext();
  return (
    <FormField label={label} required={required} hint={hint} error={get(errors, name)?.message}>
      {(field) => <Control {...field} {...props} {...register(name, rules)} />}
    </FormField>
  );
}

export function ControlledField({ as: Control, name, label, required, hint, onValue, ...props }) {
  const { control } = useFormContext();
  return (
    <Controller control={control} name={name} render={({ field: { ref, ...input }, fieldState }) => (
      <FormField label={label} required={required} hint={hint} error={fieldState.error?.message}>
        {(field) => <Control {...field} {...props} {...input} ref={ref} onChange={(value) => { input.onChange(value); onValue?.(value); }} />}
      </FormField>
    )} />
  );
}

export function CheckboxField({ name, label }) {
  const { register } = useFormContext();
  return <Checkbox label={label} {...register(name)} />;
}
