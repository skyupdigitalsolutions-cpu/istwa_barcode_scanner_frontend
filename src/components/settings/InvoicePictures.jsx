import { Card } from '../ui/Card.jsx';
import { ShopPicture } from './ShopPicture.jsx';

export function InvoicePictures({ settings }) {
  return (
    <Card title="Logo on the invoice">
      {settings.configured ? (
        <div className="md:w-1/2">
          <ShopPicture kind="logo" label="Logo" savedKey={settings.logo_key}
            hint="Leave empty to print the ISTWA logo. A chosen photo is saved at once." />
        </div>
      ) : <p className="text-muted">First fill in the shop details below and save them.</p>}
    </Card>
  );
}
