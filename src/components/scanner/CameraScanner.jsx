import { Flashlight, RefreshCw, SwitchCamera, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useCameraScanner } from '../../hooks/useCameraScanner.js';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { IconButton } from '../ui/IconButton.jsx';

const HINTS = {
  slow: 'Not reading? Hold the phone 10 to 15 cm away, keep it still, and use more light.',
  repeat: 'Already added. For one more piece, move the sticker away for a second and scan again.',
  other: 'This is not an ISTWA sticker. Hold the ISTWA barcode inside the frame.',
};

export function CameraScanner({ onScan, onClose, lastName }) {
  const { videoRef, error, hint, can, options, retry, toggleTorch, toggleZoom, switchCamera } = useCameraScanner(onScan);
  return (
    <Card className="p-3 sm:p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-muted">Hold the label inside the frame</p>
        <div className="flex">
          {can.zoom && <IconButton icon={options.zoom === 1 ? ZoomIn : ZoomOut} label={options.zoom === 1 ? 'Zoom in' : 'Zoom out'} onClick={toggleZoom} />}
          {can.torch && <IconButton icon={Flashlight} label={options.torch ? 'Torch off' : 'Torch on'} onClick={toggleTorch} />}
          <IconButton icon={SwitchCamera} label="Change camera" onClick={switchCamera} />
          {onClose && <IconButton icon={X} label="Close camera" onClick={onClose} />}
        </div>
      </div>
      {error
        ? (
          <div className="flex flex-col items-start gap-3 rounded-lg bg-danger-soft p-4">
            <p role="alert" className="text-danger">{error}</p>
            <Button variant="secondary" icon={RefreshCw} onClick={retry}>Try again</Button>
          </div>
        )
        : (
          <div className="relative overflow-hidden rounded-lg bg-ink">
            <video ref={videoRef} muted playsInline className="aspect-4/3 w-full md:aspect-video object-cover" />
            <div aria-hidden className="absolute inset-x-8 inset-y-6 rounded-lg border-2 border-zari" />
          </div>
        )}
      <p role="status" className="mt-2 min-h-6 text-sm font-medium text-success">{lastName && `Added: ${lastName}`}</p>
      {hint && !error && <p className="text-sm text-warning">{HINTS[hint]}</p>}
    </Card>
  );
}
