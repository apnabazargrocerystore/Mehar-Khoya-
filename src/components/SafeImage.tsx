import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

const OPTIMIZED_ASSET_MAP: Record<string, string> = {
  '/assets/aistudio/IMG-20261230-WA0029_75f02a58.webp': '/assets/optimized/logo.webp',
  '/assets/aistudio/IMG-20261230-WA0011_42f300bf.webp': '/assets/optimized/hero_1.webp',
  '/assets/aistudio/IMG-20261230-WA0021_150d1dc1.webp': '/assets/optimized/hero_2.webp',
  '/assets/aistudio/IMG-20261230-WA0017_0f7c5ad8.webp': '/assets/optimized/hero_3.webp',
  '/assets/aistudio/IMG-20261230-WA0019_bfb00357.webp': '/assets/optimized/hero_4.webp',
  '/assets/aistudio/IMG-20261230-WA0004_e256463b.webp': '/assets/optimized/khoya_fresh.webp',
  '/assets/aistudio/IMG-20261230-WA0007_d2b2b162.webp': '/assets/optimized/khoya_green.webp',
  '/assets/aistudio/IMG-20261230-WA0009_46216d0b.webp': '/assets/optimized/khoya_sugarfree.webp',
  '/assets/aistudio/IMG-20261220-WA0077_43d2caa2.webp': '/assets/optimized/sapna_mehndi.webp',
};

export function resolveOptimizedImageUrl(src?: string): string | undefined {
  if (!src) return src;
  return OPTIMIZED_ASSET_MAP[src] || src;
}

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveOptimizedImageUrl(src);

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F4E8D5] to-[#E6F0EA] text-[#245B3A] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Leaf className="w-8 h-8 mb-2 opacity-60" strokeWidth={1.5} />
        {fallbackTitle && (
          <span className="font-display text-base font-semibold leading-snug">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
    />
  );
};
