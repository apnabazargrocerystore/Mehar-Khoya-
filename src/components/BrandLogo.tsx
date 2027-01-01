import React, { useState } from 'react';
import { BRAND_LOGO_IMAGE } from '../data/defaults';
import { resolveOptimizedImageUrl } from './SafeImage';

interface BrandLogoProps {
  logoUrl?: string;
  size?: number;
  variant?: 'dark' | 'light' | 'crest';
  showText?: boolean;
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoUrl,
  size = 40,
  variant = 'dark',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const rawSrc = logoUrl && logoUrl.trim() ? logoUrl : BRAND_LOGO_IMAGE;
  const src = resolveOptimizedImageUrl(rawSrc) || BRAND_LOGO_IMAGE;

  // Render crisp full horizontal wordmark logo without circular cropping
  if (!imgFailed) {
    const heightPx =
      variant === 'crest'
        ? Math.min(Math.max(size, 76), 118)
        : Math.max(size, 32);

    if (variant === 'light') {
      return (
        <span className="inline-flex items-center bg-white/95 rounded-2xl px-3.5 py-2 shadow-sm shrink-0">
          <img
            src={src}
            alt="Meher Special Khoya — Pure and Natural"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            style={{ height: heightPx }}
            fetchPriority="high"
            decoding="async"
            className="w-auto max-w-[88vw] sm:max-w-[360px] object-contain"
          />
        </span>
      );
    }

    return (
      <span className="inline-flex items-center justify-center shrink-0">
        <img
          src={src}
          alt="Meher Special Khoya — Pure and Natural"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          style={{ height: heightPx }}
          fetchPriority="high"
          decoding="async"
          className={`w-auto object-contain mix-blend-multiply ${
            variant === 'crest'
              ? 'max-w-[90vw] sm:max-w-[400px]'
              : 'max-w-[88vw] sm:max-w-[360px]'
          }`}
        />
      </span>
    );
  }

  return (
    <span
      className={`font-display font-bold text-xl tracking-tight whitespace-nowrap ${
        variant === 'light' ? 'text-[#FFFDF6]' : 'text-[#245B3A]'
      }`}
    >
      Meher Special Khoya
    </span>
  );
};
