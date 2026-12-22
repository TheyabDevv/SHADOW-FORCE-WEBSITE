import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';

interface TacticalFrameProps {
  children: React.ReactNode;
  className?: string;
  bracketSize?: 'sm' | 'md';
  showScanBeam?: boolean;
}

export const TacticalFrame: React.FC<TacticalFrameProps> = ({
  children,
  className = '',
  bracketSize = 'md',
  showScanBeam = false,
}) => {
  const sizeClass = bracketSize === 'sm' ? 'h-2.5 w-2.5' : 'h-3.5 w-3.5';

  return (
    <div
      className={`relative overflow-hidden border border-sky-400/18 bg-[#0a111c]/90 ${className}`}
    >
      {/* Corner reticle brackets inspired by dossier viewer */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 z-10 ${sizeClass} border-t-2 border-l-2 border-sky-400/70`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 right-0 z-10 ${sizeClass} border-t-2 border-r-2 border-sky-400/70`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 z-10 ${sizeClass} border-b-2 border-l-2 border-sky-400/70`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 right-0 z-10 ${sizeClass} border-b-2 border-r-2 border-sky-400/70`}
      />

      {showScanBeam && (
        <div
          aria-hidden="true"
          className="animate-scan-beam pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-transparent via-sky-400/10 to-transparent"
        />
      )}

      {children}
    </div>
  );
};

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel = 'Image unavailable',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0b1320] to-[#070b12] p-6 text-center text-sky-200/70">
        <ShieldAlert className="h-8 w-8 text-sky-400/60" />
        <span className="font-mono text-xs tracking-wider uppercase">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
