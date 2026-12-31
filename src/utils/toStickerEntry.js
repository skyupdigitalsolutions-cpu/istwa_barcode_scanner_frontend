// Only what a sticker needs, to hand over to the Stickers page.
export const toStickerEntry = (saree, count = 1) => ({ count, saree: {
  _id: saree._id, name: saree.name, sku: saree.sku, barcode: saree.barcode, price: saree.price, mrp: saree.mrp,
  region: saree.region, fabric: saree.fabric, colour: saree.colour, photo_key: saree.photo_key,
} });
