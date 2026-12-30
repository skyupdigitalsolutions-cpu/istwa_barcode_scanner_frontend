import { Input } from './Input.jsx';

// Gives a number to the form, or undefined when it is empty.
export function WholeNumberInput({ value, onChange, maxLength = 6, ...props }) {
  return (
    <Input inputMode="numeric" maxLength={maxLength} {...props} value={value ?? ''}
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, '');
        onChange(digits === '' ? undefined : Number(digits));
      }} />
  );
}
