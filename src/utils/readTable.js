const MAX_SIZE = 5 * 1024 * 1024;

async function readCsv(file) {
  const { default: Papa } = await import('papaparse');
  return Papa.parse(await file.text(), { skipEmptyLines: false }).data;
}

async function readExcel(file) {
  const { readSheet } = await import('read-excel-file/universal-single-thread');
  return readSheet(await file.arrayBuffer());
}

// Gives the first sheet as rows of cells. The file is read in the browser and is not uploaded.
export async function readTable(file) {
  const type = file.name.toLowerCase().split('.').pop();
  if (!['xlsx', 'csv'].includes(type)) throw 'Choose an Excel (.xlsx) or CSV file. An old .xls file must be saved as .xlsx first.';
  if (file.size > MAX_SIZE) throw 'This file is too large. Use a file under 5 MB.';
  try {
    return type === 'csv' ? await readCsv(file) : await readExcel(file);
  } catch {
    throw 'This file could not be read. Open it in Excel, save it again as .xlsx, and try once more.';
  }
}
