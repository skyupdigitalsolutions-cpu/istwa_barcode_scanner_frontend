import { Link } from 'react-router';
import { buttonStyles } from './buttonStyles.js';

export function ButtonLink({ variant, icon: Icon, className, children, ...props }) {
  return (
    <Link {...props} className={buttonStyles(variant, className)}>
      {Icon && <Icon aria-hidden className="size-5" />}
      {children}
    </Link>
  );
}
