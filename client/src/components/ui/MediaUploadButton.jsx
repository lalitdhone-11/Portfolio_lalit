import { useRef, useState } from 'react';
import { uploadMedia } from '../../services/adminMediaApi';
import { Button } from './Button';

export function MediaUploadButton({
  onUploaded,
  accept = 'image/jpeg,image/png,image/webp,image/gif,application/pdf',
  label = 'Upload',
  size = 'sm',
  variant = 'secondary',
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const asset = await uploadMedia(file);
      if (asset?.secureUrl) {
        onUploaded?.(asset);
      }
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="sr-only"
      />
      <Button
        type="button"
        variant={variant}
        size={size}
        icon="upload"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
      >
        {uploading ? 'Uploading...' : label}
      </Button>
      {error && (
        <p role="alert" className="text-[12px] text-error max-w-xs">
          {error}
        </p>
      )}
    </div>
  );
}
