import { useNavigate, useParams } from 'react-router';
import { BarcodeImage } from '../components/sarees/BarcodeImage.jsx';
import { StockCount } from '../components/sarees/StockCount.jsx';
import { SareeForm } from '../components/sarees/SareeForm.jsx';
import { Card } from '../components/ui/Card.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { QueryView } from '../components/ui/QueryView.jsx';
import { useSaree } from '../hooks/useSarees.js';
import { useSettings } from '../hooks/useSettings.js';

function SareeBarcode({ saree }) {
  return (
    <Card className="mb-5">
      <div className="flex flex-wrap items-center gap-6">
        <BarcodeImage barcode={saree.barcode} />
        <BarcodeImage barcode={saree.barcode} type="qr" />
        <p className="text-muted">Barcode <span className="font-medium text-ink tabular-nums">{saree.barcode}</span></p>
        <p className="text-muted">Stock <span className="font-medium text-ink"><StockCount saree={saree} /></span></p>
      </div>
    </Card>
  );
}

function EditSaree({ id, ...props }) {
  const saree = useSaree(id);
  return (
    <QueryView query={saree}>
      {(data) => (
        <>
          <SareeBarcode saree={data} />
          <SareeForm saree={data} {...props} />
        </>
      )}
    </QueryView>
  );
}

export function SareeFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const settings = useSettings();
  const onSaved = (saree, andPrint) => navigate(andPrint ? `/labels?saree=${saree._id}` : '/sarees');

  return (
    <>
      <PageHeader title={id ? 'Edit saree' : 'Add saree'} />
      <QueryView query={settings}>
        {({ margin_rules: marginRules, gst_added: gstAdded }) => (id
          ? <EditSaree key={id} id={id} marginRules={marginRules} gstAdded={gstAdded} onSaved={onSaved} />
          : <SareeForm marginRules={marginRules} gstAdded={gstAdded} onSaved={onSaved} />)}
      </QueryView>
    </>
  );
}
