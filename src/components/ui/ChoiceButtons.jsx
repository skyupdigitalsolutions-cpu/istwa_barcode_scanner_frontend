import { cn } from '../../utils/cn.js';

// Two or more choices next to each other. One of them is always chosen.
export function ChoiceButtons({ legend, name, choices, value, onChange }) {
  return (
    <fieldset className="grid grid-cols-2 gap-2">
      <legend className="sr-only">{legend}</legend>
      {choices.map((choice) => (
        <label key={String(choice.value)} className={cn('flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-2 text-center has-focus-visible:outline-2 has-focus-visible:outline-brand-600',
          value === choice.value ? 'border-brand-600 bg-brand-50 font-medium text-brand-600' : 'border-field')}>
          <input type="radio" name={name} className="sr-only" checked={value === choice.value} onChange={() => onChange(choice.value)} />
          {choice.label}
        </label>
      ))}
    </fieldset>
  );
}
