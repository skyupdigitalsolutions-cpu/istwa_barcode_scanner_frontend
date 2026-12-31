import { useRemoveSaree } from '../../hooks/useSarees.js';
import { ConfirmDialog } from '../ui/ConfirmDialog.jsx';

export function DeleteSareeDialog({ saree, onClose }) {
  const remove = useRemoveSaree({ onRemoved: onClose });
  return (
    <ConfirmDialog title={`Delete ${saree.name}?`} action="Delete saree" loading={remove.isPending} onConfirm={() => remove.mutate(saree._id)} onClose={onClose}>
      <p>It moves to the recycle bin, and you can restore it there. Until then its sticker cannot be sold. Old bills do not change.</p>
      {saree.stock > 0 && <p className="mt-3 rounded-lg bg-warning-soft p-3 text-sm text-warning">{saree.stock} {saree.stock === 1 ? 'piece is' : 'pieces are'} still in stock. They no longer count in your stock and reports.</p>}
    </ConfirmDialog>
  );
}
