import { Controller, get, useFormContext } from 'react-hook-form';
import { FormField } from './FormField.jsx';
import { Input } from './Input.jsx';

// Form fields already connected to react-hook-form, with their label and error message.
export function RegisteredField({ as: Control = Input, name, label, required, rules, ...props }) {
  const { register, formState: { errors } } = useFormContext();
  return (
    <FormField label={label} required={required} error={get(errors, name)?.message}>
      {(field) => <Control {...field} {...props} {...register(name, rules)} />}
    </FormField>
  );
}

export function ControlledField({ as: Control, name, label, required, ...props }) {
  const { control } = useFormContext();
  return (
    <Controller control={control} name={name} render={({ field: { ref, ...input }, fieldState }) => (
      <FormField label={label} required={required} error={fieldState.error?.message}>
        {(field) => <Control {...field} {...props} {...input} ref={ref} />}
      </FormField>
    )} />
  );
}
