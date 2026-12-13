import React, { useState } from 'react';
import { CafeSilhouette, Product } from '../types/store';

function StudioCafeSvg({
  silhouette,
  accent,
  name,
  compact = false,
}: {
  silhouette: CafeSilhouette;
  accent: string;
  name: string;
  compact?: boolean;
}) {
  const shortTitle = name.split(' ').slice(0, 2).join(' ');

  if (silhouette === 'chocolate-pastry') {
    return (
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-md" role="img" aria-label={name}>
        <defs>
          <linearGradient id="pastryGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E4A865" />
            <stop offset="55%" stopColor="#C47D3B" />
            <stop offset="100%" stopColor="#8A4D1F" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="146" rx="76" ry="22" fill="#FBF5EE" stroke="#E5D4C6" strokeWidth="2" />
        <rect x="44" y="84" width="112" height="58" rx="22" fill="url(#pastryGold)" />
        <path d="M56 106 Q100 94 144 106" fill="none" stroke="#8C4E22" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
        <path d="M58 122 Q100 112 142 122" fill="none" stroke="#7D4119" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        <circle cx="72" cy="128" r="7" fill="#3B1A12" />
        <circle cx="128" cy="128" r="7" fill="#3B1A12" />
        {!compact && (
          <text x="100" y="176" textAnchor="middle" fill="#6D5247" fontSize="10" fontWeight="700" fontFamily="Baloo Bhaijaan 2, sans-serif">
            {shortTitle}
          </text>
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 240" className="w-full h-full drop-shadow-md" role="img" aria-label={name}>
      <defs>
        <linearGradient id={`cup-${silhouette}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4A2218" />
          <stop offset="48%" stopColor={accent} />
          <stop offset="100%" stopColor="#35160E" />
        </linearGradient>
      </defs>
      {/* Saucer */}
      <ellipse cx="90" cy="186" rx="64" ry="15" fill="#FBF6F1" stroke="#E1CFC2" strokeWidth="2" />
      {/* Glass body */}
      <path d="M46 78 L134 78 L122 172 C121 180 113 185 104 185 L76 185 C67 185 59 180 58 172 Z" fill={`url(#cup-${silhouette})`} />
      {/* Silky microfoam layer */}
      <path d="M46 78 L134 78 L130 110 C106 116 74 116 50 110 Z" fill="#F3DFC8" />
      <ellipse cx="90" cy="78" rx="44" ry="11" fill="#F8E9D8" stroke="#E2C3A4" strokeWidth="1.5" />
      {/* Rosetta swirl */}
      <path d="M74 78 Q90 69 106 78 Q90 86 74 78 Z" fill="#B67647" opacity="0.55" />
      {/* Glass vertical highlight */}
      <rect x="60" y="96" width="7" height="72" rx="3.5" fill="#FFFFFF" opacity="0.22" />
      {!compact && (
        <text x="90" y="216" textAnchor="middle" fill="#6D5247" fontSize="10" fontWeight="700" fontFamily="Baloo Bhaijaan 2, sans-serif">
          {shortTitle}
        </text>
      )}
    </svg>
  );
}

export function ProductStudioImage({
  product,
  variant = 'detail',
  className = '',
}: {
  product: Product;
  variant?: 'detail' | 'card' | 'featured';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src =
    variant === 'featured'
      ? product.featuredImage ?? product.detailImage
      : product.detailImage;

  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <StudioCafeSvg
          silhouette={product.silhouette}
          accent={product.accentColor}
          name={product.name}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${product.name} — ${product.subtitle}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function CartItemThumb({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-[16px] sm:rounded-[18px] bg-[#835344] overflow-hidden shrink-0 flex items-end justify-center">
      {/* Soft warm crema arch backdrop matching Screen 3 */}
      <div
        className="absolute inset-x-1.5 bottom-0 h-11 rounded-t-full bg-[#EFE0D5]/90"
        aria-hidden="true"
      />
      {product.thumbnailImage && !failed ? (
        <img
          src={product.thumbnailImage}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="relative z-10 w-full h-full object-cover object-center mix-blend-multiply scale-105"
        />
      ) : (
        <div className="relative z-10 w-12 h-14 pb-0.5">
          <StudioCafeSvg
            silhouette={product.silhouette}
            accent={product.accentColor}
            name={product.name}
            compact
          />
        </div>
      )}
    </div>
  );
}

export function MiniCartItemTile({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="w-9 h-10 rounded-xl bg-[#845343] overflow-hidden flex items-center justify-center shrink-0 ring-1 ring-white/15">
      {product.thumbnailImage && !failed ? (
        <img
          src={product.thumbnailImage}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-center mix-blend-multiply scale-110"
        />
      ) : (
        <div className="w-7 h-8">
          <StudioCafeSvg
            silhouette={product.silhouette}
            accent={product.accentColor}
            name={product.name}
            compact
          />
        </div>
      )}
    </div>
  );
}
