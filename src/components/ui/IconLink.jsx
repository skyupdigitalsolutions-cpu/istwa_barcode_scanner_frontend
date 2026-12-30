import { Link } from 'react-router';

export function IconLink({ icon: Icon, label, ...props }) {
  return (
    <Link {...props} title={label} aria-label={label}
      className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-canvas focus-visible:outline-2 focus-visible:outline-brand-600">
      <Icon aria-hidden className="size-5" />
    </Link>
  );
}
