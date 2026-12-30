import { Button } from './Button.jsx';
import { Modal } from './Modal.jsx';

export function ConfirmDialog({ title, action, loading, onConfirm, onClose, children }) {
  return (
    <Modal title={title} onClose={onClose}>
      {children}
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Go back</Button>
        <Button variant="danger" loading={loading} onClick={onConfirm}>{action}</Button>
      </div>
    </Modal>
  );
}
