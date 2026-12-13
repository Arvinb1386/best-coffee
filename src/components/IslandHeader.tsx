import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LUXURY_EASE, QUICK_TRANSITION, SOFT_SPRING } from '../utils/motionPresets';
import { toPersianDigits } from '../utils/storeLogic';
import { CoffeeCupIcon } from './Icons';
import {
  BRAND_CUP_FLIGHT_TRANSITION,
  BRAND_CUP_LAYOUT_ID,
  LoaderStage,
} from './PageLoader';

export type HeaderNavView = 'home' | 'detail' | 'cart';

interface IslandHeaderProps {
  totalItems: number;
  disableIsland?: boolean;
  loaderStage?: LoaderStage;
  onNavClick: (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string,
    targetMobileView: HeaderNavView
  ) => void;
  onOpenCart: () => void;
}

const NAV_LINKS: Array<{ id: string; label: string; view: HeaderNavView }> = [
  { id: 'discover', label: 'کشف طعم‌ها', view: 'home' },
  { id: 'featured', label: 'منتخب هفته', view: 'home' },
  { id: 'brew-bar', label: 'بار دم‌آوری', view: 'detail' },
  { id: 'menu', label: 'منوی کافه', view: 'home' },
];

const ISLAND_SPRING = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 27,
  mass: 0.88,
};

export function IslandHeader({
  totalItems,
  disableIsland = false,
  loaderStage = 'ready',
  onNavClick,
  onOpenCart,
}: IslandHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('discover');

  useEffect(() => {
    const updateScrollState = () => {
      const y = window.scrollY;
      setIsScrolled((prev) => {
        if (prev) return y > 18;
        return y > 44;
      });

      const menuEl = document.getElementById('menu');
      if (menuEl && menuEl.getBoundingClientRect().top <= 180) {
        setActiveSection('menu');
      } else if (y > 120) {
        setActiveSection('featured');
      } else {
        setActiveSection('discover');
      }
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  const isPageRevealed = loaderStage === 'ready';
  const isBrandIconDocked = loaderStage !== 'loading';
  const isIsland = isScrolled && !disableIsland && isPageRevealed;

  return (
    <header
      data-island={isIsland ? 'true' : 'false'}
      className={`sticky top-0 w-full h-16 flex items-center justify-center pointer-events-none ${
        isPageRevealed ? 'z-40' : 'z-[60]'
      }`}
    >
      <motion.div
        layout
        transition={{ layout: ISLAND_SPRING }}
        className={`relative flex items-center justify-center text-[#281812] transition-[background-color,border-color,box-shadow] duration-500 ${
          isPageRevealed ? 'pointer-events-auto' : 'pointer-events-none'
        } ${
          !isPageRevealed
            ? 'mt-0 w-full h-16 rounded-none bg-transparent border-b border-transparent shadow-none'
            : isIsland
              ? 'mt-3 w-[calc(100%-24px)] max-w-[356px] sm:max-w-[660px] lg:max-w-[780px] h-[54px] rounded-full bg-[#F4ECE6]/92 backdrop-blur-xl border border-[#DFCEC2] shadow-[0_18px_40px_-14px_rgba(78,34,25,0.24),0_1px_0_rgba(255,255,255,0.8)_inset]'
              : 'mt-0 w-full h-16 rounded-none bg-[#F4ECE6]/92 backdrop-blur-md border-b border-[#E0D0C5]/80 shadow-none'
        }`}
      >
        {/* Dedicated clipped layer for glass sheen so flying brand icon is never clipped */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
        >
          <AnimatePresence>
            {isIsland && (
              <motion.span
                key="island-sheen"
                initial={{ x: '130%', opacity: 0.85 }}
                animate={{ x: '-140%', opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.72, ease: LUXURY_EASE }}
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-l from-transparent via-white/60 to-transparent -skew-x-12"
              />
            )}
          </AnimatePresence>
        </div>

        {/* Inner Container */}
        <div
          className={`relative z-10 w-full flex items-center justify-between gap-3 sm:gap-6 ${
            isIsland
              ? 'px-4 sm:px-5'
              : 'max-w-[1360px] mx-auto px-3.5 sm:px-6 lg:px-8'
          }`}
        >
          {/* Brand Lockup with Reserved Landing Slot for Flying Coffee Cup */}
          <motion.a
            layout="position"
            transition={ISLAND_SPRING}
            href="#discover"
            onClick={(e) => {
              setActiveSection('discover');
              onNavClick(e, 'discover', 'home');
            }}
            className={`inline-flex items-center gap-2 font-extrabold text-[#4E2219] whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219] rounded-full ${
              isIsland ? 'text-[17px] sm:text-[18px]' : 'text-[19px]'
            }`}
          >
            <span
              data-brand-cup-slot={isBrandIconDocked ? 'docked' : 'waiting'}
              className="relative inline-flex items-center justify-center w-6 h-6 shrink-0"
            >
              {loaderStage === 'flying' ? (
                <motion.span
                  layoutId={BRAND_CUP_LAYOUT_ID}
                  transition={BRAND_CUP_FLIGHT_TRANSITION}
                  className="relative z-[60] w-6 h-6 text-[#4E2219] flex items-center justify-center"
                >
                  <CoffeeCupIcon className="w-full h-full" />
                </motion.span>
              ) : isBrandIconDocked ? (
                <span className="w-6 h-6 text-[#4E2219] flex items-center justify-center">
                  <CoffeeCupIcon className="w-full h-full" />
                </span>
              ) : null}
            </span>
            <motion.span
              animate={{ opacity: isPageRevealed ? 1 : 0 }}
              transition={{ duration: 0.45, ease: LUXURY_EASE }}
            >
              بهترین قهوه
            </motion.span>
          </motion.a>

          {/* Navigation Links (fade in once cup arrives and page reveals) */}
          <motion.nav
            layout="position"
            animate={{ opacity: isPageRevealed ? 1 : 0 }}
            transition={{
              layout: ISLAND_SPRING,
              opacity: { duration: 0.45, ease: LUXURY_EASE },
            }}
            aria-label="منوی اصلی"
            className={`hidden md:flex items-center font-medium text-[#5A3F34] ${
              isIsland ? 'gap-1.5 text-[13.5px]' : 'gap-7 text-[14px]'
            }`}
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    setActiveSection(link.id);
                    onNavClick(e, link.id, link.view);
                  }}
                  className={`relative whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isIsland
                      ? `px-3 py-1.5 rounded-full ${
                          isActive
                            ? 'text-[#4E2219] font-semibold'
                            : 'text-[#5A3F34] hover:text-[#4E2219]'
                        }`
                      : `py-1 text-[#5A3F34] hover:text-[#4E2219] after:content-[''] after:absolute after:right-0 after:bottom-0 after:h-[1.5px] after:w-full after:origin-right after:scale-x-0 after:bg-[#4E2219] after:transition-transform after:duration-200 hover:after:scale-x-100`
                  }`}
                >
                  {isIsland && isActive && (
                    <motion.span
                      layoutId="island-nav-pill"
                      transition={SOFT_SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[#E8D8CC]/80 ring-1 ring-[#DECAC0]/70"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              );
            })}
          </motion.nav>

          {/* Cart Button (fade in once cup arrives and page reveals) */}
          <motion.button
            layout="position"
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            animate={{ opacity: isPageRevealed ? 1 : 0 }}
            transition={{
              layout: ISLAND_SPRING,
              opacity: { duration: 0.45, ease: LUXURY_EASE },
              scale: SOFT_SPRING,
            }}
            onClick={onOpenCart}
            aria-label={`باز کردن سبد خرید با ${toPersianDigits(totalItems)} محصول`}
            className={`inline-flex items-center gap-2 rounded-full bg-[#4E2219] text-white font-semibold shadow-sm hover:bg-[#3A1710] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219] focus-visible:ring-offset-2 ${
              isIsland
                ? 'pr-3.5 pl-1 py-1 text-[12.5px]'
                : 'pr-4 pl-1.5 py-1.5 text-[13.5px]'
            }`}
          >
            <span>سبد خرید</span>
            <motion.span
              key={totalItems}
              initial={{ scale: 0.8 }}
              animate={{ scale: [0.8, 1.18, 1] }}
              transition={QUICK_TRANSITION}
              className={`rounded-full bg-[#F5C796] text-[#281812] font-bold tabular-nums flex items-center justify-center ${
                isIsland ? 'w-6 h-6 text-[11.5px]' : 'w-7 h-7 text-[12.5px]'
              }`}
            >
              {toPersianDigits(totalItems)}
            </motion.span>
          </motion.button>
        </div>
      </motion.div>
    </header>
  );
}
