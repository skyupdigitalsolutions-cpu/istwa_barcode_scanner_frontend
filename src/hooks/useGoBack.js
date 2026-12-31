import { useLocation, useNavigate } from 'react-router';

const HOME = '/sarees';

// Opens the page before this one. After a fresh start or a shared link there is none, so the list that
// this page belongs to opens instead. Gives null on the first page, where there is nothing to go back to.
export function useGoBack() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  if (window.history.state?.idx > 0) return () => navigate(-1);
  const [, section, rest] = pathname.split('/');
  const parent = rest ? `/${section}` : HOME;
  return parent === pathname ? null : () => navigate(parent, { replace: true });
}
