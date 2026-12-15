import { useRef, useState } from 'react';
import { Camera, Loader2, Trash2, Upload } from 'lucide-react';
import { api } from '../../lib/api';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export default function ProfileImageUpload({ user, onUpdated }) {
  const inputRef = useRef(null);
  const [localPreview, setLocalPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const preview = localPreview ?? user?.profileImage?.secureUrl ?? '';

  const initials = (user?.fullName || user?.name || user?.nickname || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'U';

  const pick = () => inputRef.current?.click();

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED.includes(file.type)) {
      setError('Use a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setError('Image must be 5 MB or smaller.');
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setError('');
    setLocalPreview(localUrl);
    setBusy(true);
    try {
      const res = await api.uploadAvatar(file);
      const profileImage = res?.profileImage || null;
      setLocalPreview(null);
      onUpdated?.(profileImage);
    } catch (err) {
      setLocalPreview(null);
      setError(err?.message || 'Upload failed.');
    } finally {
      URL.revokeObjectURL(localUrl);
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!preview) return;
    setBusy(true);
    setError('');
    try {
      await api.deleteAvatar();
      setLocalPreview(null);
      onUpdated?.(null);
    } catch (err) {
      setError(err?.message || 'Could not remove image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative h-24 w-24 shrink-0">
        <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-hairline bg-soft-lavender text-electric-indigo dark:border-dark-outline dark:bg-dark-primary-container dark:text-dark-primary">
          {preview ? (
            <img src={preview} alt="Profile" className="h-full w-full object-cover" />
          ) : (
            <span className="font-headline text-title-lg">{initials}</span>
          )}
        </div>
        <button
          type="button"
          onClick={pick}
          disabled={busy}
          aria-label="Upload profile image"
          className="absolute -bottom-2 -right-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-electric-indigo text-white shadow-md hover:bg-electric-indigo-hover disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
        </button>
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-headline text-label-sm text-charcoal dark:text-dark-on-surface">Profile photo</p>
        <p className="mt-1 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          This photo appears on your profile and replaces goal imagery across your dashboard.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={pick}
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-full border border-hairline px-3 py-2 text-label-sm text-charcoal hover:border-electric-indigo hover:text-electric-indigo disabled:opacity-60 dark:border-dark-outline dark:text-dark-on-surface"
          >
            <Upload className="h-4 w-4" /> {preview ? 'Change photo' : 'Upload photo'}
          </button>
          {preview && (
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full border border-red-200 px-3 py-2 text-label-sm text-red-600 hover:bg-red-50 disabled:opacity-60 dark:border-red-900/40 dark:hover:bg-red-950/30"
            >
              <Trash2 className="h-4 w-4" /> Remove
            </button>
          )}
          <span className="text-label-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">JPEG, PNG or WebP. Max 5 MB.</span>
        </div>
        {error && <p className="mt-2 text-label-sm text-red-600">{error}</p>}
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onFile} />
      </div>
    </div>
  );
}
