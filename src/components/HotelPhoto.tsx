import React, { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';
import { useHotel } from '../context/HotelContext';
import type { HotelImageSlot } from '../types/hotel';

interface HotelPhotoProps {
  slot: HotelImageSlot;
  variant?: 'light' | 'beige' | 'dark';
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  hideCaptionWhenPlaceholder?: boolean;
  minimal?: boolean;
}

/**
 * Renders the hotel's authentic photograph from /public/images/ (or an admin-configured URL).
 * If the real photograph file is not yet supplied, renders a bespoke architectural placeholder
 * frame instead of substituting unrelated stock photography.
 */
export const HotelPhoto: React.FC<HotelPhotoProps> = ({
  slot,
  variant = 'light',
  className = '',
  imgClassName = '',
  priority = false,
  hideCaptionWhenPlaceholder = false,
  minimal = false,
}) => {
  const { getPhotoSrc } = useHotel();
  const resolvedSrc = getPhotoSrc(slot.id, slot.src);
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setHasError(false);
    setLoaded(false);
  }, [resolvedSrc]);

  const draftClass =
    variant === 'dark'
      ? 'editorial-draft-dark text-ivory'
      : variant === 'beige'
        ? 'editorial-draft-beige text-charcoal'
        : 'editorial-draft-light text-charcoal';

  const borderCornerColor =
    variant === 'dark' ? 'border-gold/45' : 'border-gold/65';

  const subtleTextColor =
    variant === 'dark' ? 'text-ivory/55' : 'text-charcoal/55';

  const titleTextColor =
    variant === 'dark' ? 'text-ivory/85' : 'text-charcoal/80';

  const filename = slot.src.split('/').pop() ?? slot.src;

  return (
    <div className={`relative overflow-hidden ${draftClass} ${className}`}>
      {!hasError && (
        <img
          src={resolvedSrc}
          alt={slot.alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={() => setLoaded(true)}
          onError={() => setHasError(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-luxury ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      )}

      {/* Bespoke architectural frame shown only until actual hotel photography is placed in /public/images/ */}
      {(hasError || !loaded) && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center select-none"
          role="img"
          aria-label={`${slot.alt} (Awaiting actual hotel photograph: ${filename})`}
        >
          {/* Architectural corner registration marks */}
          <span
            className={`absolute top-4 left-4 h-5 w-5 border-t border-l ${borderCornerColor}`}
          />
          <span
            className={`absolute top-4 right-4 h-5 w-5 border-t border-r ${borderCornerColor}`}
          />
          <span
            className={`absolute bottom-4 left-4 h-5 w-5 border-b border-l ${borderCornerColor}`}
          />
          <span
            className={`absolute bottom-4 right-4 h-5 w-5 border-b border-r ${borderCornerColor}`}
          />

          {/* Whisper-light serif architectural monogram watermark */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute font-serif text-[72px] sm:text-[110px] font-light tracking-[0.14em] leading-none ${
              variant === 'dark' ? 'text-gold/[0.055]' : 'text-charcoal/[0.04]'
            }`}
          >
            RR
          </span>

          {!hideCaptionWhenPlaceholder && (
            <div className="relative z-10 flex flex-col items-center max-w-[260px]">
              <div
                className={`mb-3 flex h-9 w-9 items-center justify-center border ${
                  variant === 'dark'
                    ? 'border-gold/35 text-gold/80'
                    : 'border-charcoal/20 text-gold-deep'
                }`}
              >
                <Camera className="h-4 w-4 stroke-[1.4]" />
              </div>

              <span
                className={`text-[10px] font-medium uppercase tracking-[0.24em] ${
                  variant === 'dark' ? 'text-gold-light/85' : 'text-gold-deep'
                }`}
              >
                {minimal ? 'Photograph Pending' : 'Authentic Photo Slot'}
              </span>

              <p className={`mt-1.5 font-serif text-sm sm:text-base ${titleTextColor}`}>
                {slot.label}
              </p>

              {!minimal && (
                <p className={`mt-2 text-[11px] leading-relaxed ${subtleTextColor}`}>
                  Place real photo at <code className="font-mono text-[10px]">{slot.src}</code>
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
