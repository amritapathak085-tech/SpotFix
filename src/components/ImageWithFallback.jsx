import { useState } from 'react';
import { MapPin, CameraOff } from 'lucide-react';

export default function ImageWithFallback({
  src,
  alt,
  category,
  fallbackTitle,
  className = 'h-full w-full object-cover',
  containerClassName = 'relative overflow-hidden bg-[#0A1324]',
}) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`${containerClassName} flex flex-col items-center justify-center border-b border-slate-800/80 bg-[radial-gradient(circle_at_top_right,rgba(6,182,212,0.12),transparent_55%),linear-gradient(180deg,#0C1629_0%,#08101E_100%)] p-5 text-center`}
      >
        <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700/70 bg-slate-900/80 text-cyan-400">
          {src ? (
            <CameraOff className="h-5 w-5" aria-hidden="true" />
          ) : (
            <MapPin className="h-5 w-5" aria-hidden="true" />
          )}
        </div>
        <p className="text-xs font-medium text-slate-300">
          {fallbackTitle || category || 'Municipal Location Logged'}
        </p>
        <p className="mt-1 text-[11px] text-slate-500">
          {src ? 'Photo preview unavailable' : 'Coordinates verified · No field photo attached'}
        </p>
      </div>
    );
  }

  return (
    <div className={containerClassName}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
    </div>
  );
}
