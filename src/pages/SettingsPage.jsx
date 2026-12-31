import { InvoicePictures } from '../components/settings/InvoicePictures.jsx';
import { ShopSettingsForm } from '../components/settings/ShopSettingsForm.jsx';
import { StaffSection } from '../components/settings/StaffSection.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { useSettings } from '../hooks/useSettings.js';

export function SettingsPage() {
  const settings = useSettings();
  return (
    <>
      <PageHeader title="Settings" />
      <div className="flex flex-col gap-8">
        <QueryView query={settings}>{(data) => <><InvoicePictures settings={data} /><ShopSettingsForm settings={data} /></>}</QueryView>
        <StaffSection />
      </div>
    </>
  );
}
