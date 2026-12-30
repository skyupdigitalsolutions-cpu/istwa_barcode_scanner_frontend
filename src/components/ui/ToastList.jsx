import { Toast } from './Toast.jsx';

export function ToastList({ toasts, onClose }) {
  return (
    <div className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96 md:top-auto md:bottom-4 print:hidden">
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onClose={() => onClose(toast.id)} />
      ))}
    </div>
  );
}
