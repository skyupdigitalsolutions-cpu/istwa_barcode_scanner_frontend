import { useSettings } from '../../hooks/useSettings.js';
import { isCounted } from '../../utils/stock.js';
import { Badge } from '../ui/Badge.jsx';

export function StockCount({ saree }) {
  const { data: settings } = useSettings();
  if (!isCounted(saree)) return <span className="text-muted">Not set</span>;
  if (saree.stock === 0) return <Badge tone="danger">Out of stock</Badge>;
  if (saree.stock <= (settings?.low_stock_limit ?? -1)) return <Badge tone="warning">{saree.stock} left</Badge>;
  return <span className="tabular-nums">{saree.stock}</span>;
}
