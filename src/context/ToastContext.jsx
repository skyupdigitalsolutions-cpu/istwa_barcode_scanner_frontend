import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { ToastList } from '../components/ui/ToastList.jsx';
import { createId } from '../utils/createId.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

const MAX_TOASTS = 3;
const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const close = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback((type, message) => {
    setToasts((current) => [
      ...current.filter((toast) => toast.message !== message),
      { id: createId(), type, message },
    ].slice(-MAX_TOASTS));
  }, []);

  const value = useMemo(() => ({
    success: (message) => show('success', message),
    warning: (message) => show('warning', message),
    error: (error) => show('error', getErrorMessage(error)),
  }), [show]);

  return (
    <ToastContext value={value}>
      {children}
      <ToastList toasts={toasts} onClose={close} />
    </ToastContext>
  );
}

export const useToast = () => useContext(ToastContext);
