import { BillEditor } from '../components/invoices/BillEditor.jsx';
import { SettingsNotice } from '../components/invoices/SettingsNotice.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { useSettings } from '../hooks/useSettings.js';

export function NewInvoicePage() {
  const settings = useSettings();
  return (
    <>
      <PageHeader title="New bill" />
      <QueryView query={settings}>
        {(data) => (data.configured ? <BillEditor settings={data} /> : <SettingsNotice />)}
      </QueryView>
    </>
  );
}
