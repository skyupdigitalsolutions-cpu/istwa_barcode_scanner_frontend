export function Checkbox({ label, ...props }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base text-ink">
      <input type="checkbox" {...props} className="size-5 accent-brand-600" />
      {label}
    </label>
  );
}
