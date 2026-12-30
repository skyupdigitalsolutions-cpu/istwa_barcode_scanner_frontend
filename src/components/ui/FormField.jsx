import { useId } from 'react';
import { CircleAlert } from 'lucide-react';

export function FormField({ label, required, error, hint, children }) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': (error && errorId) || (hint && hintId) || undefined })}
      {hint && !error && <p id={hintId} className="text-sm text-muted">{hint}</p>}
      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-1 text-sm text-danger">
          <CircleAlert aria-hidden className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
