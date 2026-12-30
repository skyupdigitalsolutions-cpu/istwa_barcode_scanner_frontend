export const isCounted = (saree) => Number.isInteger(saree.stock);
export const isTooMany = (item) => isCounted(item) && item.qty > item.stock;
export const soldOutMessage = (saree) => `${saree.name} is out of stock. If you have more pieces, add them in Sarees first.`;
