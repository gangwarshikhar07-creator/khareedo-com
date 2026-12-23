import { useState } from 'react';
import { buildFallbackImage } from '../../utils/fallbackImage';

export function SmartImage({ src, alt, className = '', label, loading = 'lazy' }) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = !src || failed ? buildFallbackImage(label || alt) : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt || 'Khareedo.com product'}
      loading={loading}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={className}
    />
  );
}
