// Opens in Excel. Text that looks like a formula is made harmless.
export async function downloadCsv(name, rows) {
  const { default: Papa } = await import('papaparse');
  const text = `\uFEFF${Papa.unparse(rows, { escapeFormulae: true })}`;
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
