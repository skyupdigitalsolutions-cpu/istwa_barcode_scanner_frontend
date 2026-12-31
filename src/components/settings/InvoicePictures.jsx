import { Card } from '../ui/Card.jsx';
import { ShopPicture } from './ShopPicture.jsx';

export function InvoicePictures({ settings }) {
  return (
    <Card title="Signature and logo on the invoice">
      {settings.configured ? (
        <div className="grid gap-5 md:grid-cols-2">
          <ShopPicture kind="signature" label="Signature" savedKey={settings.signature_key}
            hint="Choose a photo of the signature on white paper. It is saved at once, and the paper is removed." />
          <ShopPicture kind="logo" label="Logo" savedKey={settings.logo_key}
            hint="Leave empty to print the ISTWA logo. A chosen photo is saved at once." />
        </div>
      ) : <p className="text-muted">First fill in the shop details below and save them.</p>}
    </Card>
  );
}
