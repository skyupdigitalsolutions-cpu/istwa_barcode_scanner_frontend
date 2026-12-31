import { formatRupees } from '#shared';
import { importSarees } from '../api/sarees.api.js';
import { ImportSteps } from '../components/import/ImportSteps.jsx';
import { ImportTabs } from '../components/import/ImportTabs.jsx';
import { SareeImportResult } from '../components/import/SareeImportResult.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { useSettings } from '../hooks/useSettings.js';
import { checkImport } from '../utils/checkImport.js';

const rupees = (value) => (Number.isFinite(value) ? formatRupees(value) : '–');
const columns = [
  { header: 'Saree', render: ({ values }) => (
    <><p className="font-medium break-words">{values.name || '–'}</p>
      <p className="text-sm text-muted">{[values.sku, values.region, values.fabric, values.colour].filter(Boolean).join(' · ')}</p></>) },
  { header: 'Excel row', render: (row) => row.number },
  { header: 'Bought for', render: ({ values }) => rupees(values.purchase_price) },
  { header: 'Selling price', render: (row) => rupees(row.selling) },
  { header: 'MRP', render: (row) => rupees(row.mrp ?? undefined) },
  { header: 'Stock', render: ({ values }) => (Number.isFinite(values.stock) ? values.stock : '–') },
  { header: 'Stickers', render: (row) => row.stickers ?? '–' },
];

export function ImportSareesPage() {
  const settings = useSettings();
  return (
    <>
      <PageHeader title="Import from Excel" />
      <ImportTabs />
      <QueryView query={settings}>
        {({ margin_rules: margins }) => (
          <ImportSteps sheet="/istwa-saree-import.xlsx" names={['saree', 'sarees']} columns={columns} Result={SareeImportResult}
            help="For sarees that are not in the software yet. One saree in each row, up to 1,000 rows. The selling price is worked out from the purchase price and your margin in Settings, and so is an empty MRP. Barcodes are created automatically from the fabric, for example IST-SIL-001."
            check={(table) => checkImport(table, margins)} send={importSarees} toValues={(row) => row.saree} />
        )}
      </QueryView>
    </>
  );
}
