import { useState, type FC } from 'react';
import { ImageOff } from 'lucide-react';

interface ItemImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
}

/**
 * Displays item photography with consistent object-cover framing
 * and graceful fallback handling when an image fails to load.
 */
export const ItemImage: FC<ItemImageProps> = ({
  src,
  alt,
  className = 'h-48 w-full object-cover',
  fallbackSrc,
}) => {
  const [failedPrimary, setFailedPrimary] = useState(false);
  const [failedFallback, setFailedFallback] = useState(false);

  const activeSrc = failedPrimary ? fallbackSrc ?? '' : src;

  if (!activeSrc || failedFallback) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-6 w-6" />
        <span className="mt-1.5 text-[11px] font-medium text-slate-500">
          Photo unavailable
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (!failedPrimary && fallbackSrc && fallbackSrc !== src) {
          setFailedPrimary(true);
        } else {
          setFailedFallback(true);
        }
      }}
      className={`object-cover ${className}`}
    />
  );
};
