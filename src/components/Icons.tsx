import React from 'react';
import { ProductCategory } from '../types/store';

interface IconProps {
  className?: string;
}

export function CoffeeCupIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9Z" />
      <path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2" />
      <path d="M8.5 5.5c0-1 .8-1.5.8-2.5" />
      <path d="M12.5 5.5c0-1 .8-1.5.8-2.5" />
      <path d="M4 21h14" />
    </svg>
  );
}

export function EspressoShotIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M6 10h10l-1 7.2a2 2 0 0 1-2 1.8H9a2 2 0 0 1-2-1.8L6 10Z" />
      <path d="M16 11.5h1.8a2 2 0 0 1 0 4h-2" />
      <path d="M6.4 13.5h9.2" />
      <path d="M9.5 6.5c0-.9.7-1.4.7-2.2" />
      <path d="M12.8 6.5c0-.9.7-1.4.7-2.2" />
    </svg>
  );
}

export function ColdBrewGlassIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M7.5 8h9l-1 11.2a1.8 1.8 0 0 1-1.8 1.8h-3.4a1.8 1.8 0 0 1-1.8-1.8L7.5 8Z" />
      <path d="M6.5 8h11" />
      <path d="M13 8V4l2.5-1" />
      <rect x="9.8" y="12" width="2.4" height="2.4" rx="0.4" />
      <rect x="12.2" y="15.2" width="2.2" height="2.2" rx="0.4" />
    </svg>
  );
}

export function TeaLeafIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M19 5c-6.5 0-12 3.2-13.5 9.5-.4 1.6-.5 3.1-.5 4.5 1.5 0 3-.1 4.5-.5C15.8 17 19 11.5 19 5Z" />
      <path d="M5 19c3-3 6.5-6.5 10.5-9.5" />
    </svg>
  );
}

export function CroissantIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4.5 15.5c-.8-1.2-.6-3.1.8-4.8C7.1 8.5 9.6 7.5 12 7.5s4.9 1 6.7 3.2c1.4 1.7 1.6 3.6.8 4.8-.7 1.1-2.1 1.4-3.3.7-1.1-.6-2.4-1.2-4.2-1.2s-3.1.6-4.2 1.2c-1.2.7-2.6.4-3.3-.7Z" />
      <path d="M9.2 8.2 8 14.5" />
      <path d="M14.8 8.2 16 14.5" />
    </svg>
  );
}

export function CategoryIcon({ category, className = 'w-5 h-5' }: { category: ProductCategory; className?: string }) {
  switch (category) {
    case 'all':
      return <CoffeeCupIcon className={className} />;
    case 'espresso':
      return <EspressoShotIcon className={className} />;
    case 'cold-brew':
      return <ColdBrewGlassIcon className={className} />;
    case 'tea':
      return <TeaLeafIcon className={className} />;
    case 'pastries':
      return <CroissantIcon className={className} />;
  }
}

export function CoffeeBeanIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <ellipse cx="12" cy="12" rx="6.2" ry="8.5" transform="rotate(-28 12 12)" />
      <path d="M8.5 5.5c1.8 3.2.5 5.4 3.5 6.5s1.7 3.3 3.5 6.5" />
    </svg>
  );
}

export function CupSizeIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M7 7h10l-1 12.2a1.8 1.8 0 0 1-1.8 1.8H9.8A1.8 1.8 0 0 1 8 19.2L7 7Z" />
      <path d="M6 7h12" />
      <path d="M8 4.5h8l1 2.5H7l1-2.5Z" />
      <path d="M7.6 12.5h8.8" />
    </svg>
  );
}

export function BasketIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 10h14l-1.4 8.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8L5 10Z" />
      <path d="M9 10 11 5" />
      <path d="M15 10 13 5" />
      <path d="M10 14v2.5" />
      <path d="M14 14v2.5" />
    </svg>
  );
}
