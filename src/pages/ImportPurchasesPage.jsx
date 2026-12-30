import { formatRupees } from '#shared';
import { importPurchases } from '../api/purchases.api.js';
import { ImportSteps } from '../components/import/ImportSteps.jsx';
import { ImportTabs } from '../components/import/ImportTabs.jsx';
import { PurchaseImportResult } from '../components/import/PurchaseImportResult.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { checkPurchases } from '../utils/checkPurchases.js';

const columns = [
  { header: 'Saree code', render: ({ values }) => values.code || '–' },
  { header: 'Excel row', render: (row) => row.number },
  { header: 'Date', render: ({ values }) => values.date || '–' },
  { header: 'Pieces', render: ({ values }) => values.qty ?? '–' },
  { header: 'Purchase price', render: ({ values }) => (Number.isFinite(values.price) ? formatRupees(values.price) : '–') },
  { header: 'Supplier', render: ({ values }) => values.supplier || '–' },
];

export function ImportPurchasesPage() {
  return (
    <>
      <PageHeader title="Import from Excel" />
      <ImportTabs />
      <ImportSteps sheet="/istwa-purchase-import.xlsx" names={['purchase', 'purchases']} columns={columns} Result={PurchaseImportResult}
        help="For new pieces of sarees that are already in the software. Each row has a purchase date and adds its pieces to the stock."
        check={checkPurchases} send={importPurchases} toValues={(row) => row.purchase} />
    </>
  );
}
