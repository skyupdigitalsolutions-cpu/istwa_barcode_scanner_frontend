import { Flashlight, SwitchCamera, X } from 'lucide-react';
import { useCameraScanner } from '../../hooks/useCameraScanner.js';
import { Card } from '../ui/Card.jsx';
import { IconButton } from '../ui/IconButton.jsx';

export function CameraScanner({ onScan, onClose, lastName }) {
  const { videoRef, error, torch, toggleTorch, switchCamera } = useCameraScanner(onScan);
  return (
    <Card className="p-3 sm:p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm text-muted">Hold the label inside the frame</p>
        <div className="flex">
          {torch.available && <IconButton icon={Flashlight} label={torch.on ? 'Torch off' : 'Torch on'} onClick={toggleTorch} />}
          <IconButton icon={SwitchCamera} label="Change camera" onClick={switchCamera} />
          {onClose && <IconButton icon={X} label="Close camera" onClick={onClose} />}
        </div>
      </div>
      {error
        ? <p role="alert" className="rounded-lg bg-danger-soft p-4 text-danger">{error}</p>
        : (
          <div className="relative overflow-hidden rounded-lg bg-ink">
            <video ref={videoRef} muted playsInline className="aspect-4/3 w-full md:aspect-video object-cover" />
            <div aria-hidden className="absolute inset-x-8 inset-y-6 rounded-lg border-2 border-zari" />
          </div>
        )}
      <p role="status" className="mt-2 min-h-6 text-sm font-medium text-success">{lastName && `Added: ${lastName}`}</p>
    </Card>
  );
}
