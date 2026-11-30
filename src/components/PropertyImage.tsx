import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { isSafeDisplayUrl } from '../utils/formatters';

interface PropertyImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function PropertyImage({ src, alt, className = '' }: PropertyImageProps) {
  const [failed, setFailed] = useState(false);
  const safeSrc = isSafeDisplayUrl(src) ? src : '';

  if (failed || !safeSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#19191E] via-[#111115] to-[#0B0B0D] text-[#C9A86A]/70 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 mb-2 stroke-[1.25]" />
        <span className="font-display text-sm tracking-wide text-[#F5F2EB]/80 line-clamp-2 max-w-[200px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
