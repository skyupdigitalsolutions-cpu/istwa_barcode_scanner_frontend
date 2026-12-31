import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useShopPicture } from '../../hooks/useSettings.js';
import { photoUrl } from '../../utils/photoUrl.js';
import { Button } from '../ui/Button.jsx';
import { PhotoUpload } from '../ui/PhotoUpload.jsx';

export function ShopPicture({ kind, label, hint, savedKey }) {
  const picture = useShopPicture(kind);
  const [error, setError] = useState(null);
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="w-full">
        <PhotoUpload whole label={label} hint={picture.isPending ? 'Saving…' : hint} error={error} onError={setError}
          currentUrl={savedKey && photoUrl(savedKey)} onSelect={(file) => picture.mutate(file)} />
      </div>
      {savedKey && <Button variant="secondary" icon={Trash2} loading={picture.isPending} onClick={() => picture.mutate(null)}>Remove {kind}</Button>}
    </div>
  );
}
