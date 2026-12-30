import { Download, FileSpreadsheet } from 'lucide-react';
import { Card } from '../ui/Card.jsx';
import { buttonStyles } from '../ui/buttonStyles.js';

export function ImportFilePicker({ error, onFile }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Card title="1. Fill the Excel sheet">
        <p className="mb-4 text-muted">One saree in each row, up to 1,000 rows. Barcodes are created automatically.</p>
        <a href="/istwa-saree-import.xlsx" download className={buttonStyles('secondary')}>
          <Download aria-hidden className="size-5" /> Download Excel sheet
        </a>
      </Card>
      <Card title="2. Choose the filled file">
        <label className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-field p-4 text-center focus-within:outline-2 focus-within:outline-brand-600 hover:bg-canvas">
          <FileSpreadsheet aria-hidden className="size-8 text-brand-600" />
          <span>Choose Excel or CSV file</span>
          <input type="file" accept=".xlsx,.csv" className="sr-only" onChange={(event) => {
            const [file] = event.target.files;
            event.target.value = '';
            if (file) onFile(file);
          }} />
        </label>
        <p className="mt-3 text-sm text-muted">Nothing is saved yet. You can check everything first.</p>
        {error && <p role="alert" className="mt-3 rounded-lg bg-danger-soft p-3 text-danger">{error}</p>}
      </Card>
    </div>
  );
}
