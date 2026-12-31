// Where the saree comes from, such as GADWAL, above its name. Sarees without a region have no empty line.
export function LabelRegion({ saree, fields }) {
  if (!fields.region || !saree.region) return null;
  return <p className="w-full truncate font-semibold uppercase">{saree.region}</p>;
}
