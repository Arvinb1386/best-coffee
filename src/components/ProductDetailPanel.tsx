import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Heart, MapPin, Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Product } from '../types/store';
import { LUXURY_EASE, QUICK_TRANSITION, SOFT_SPRING } from '../utils/motionPresets';
import { formatPaddedQty, formatPrice, toPersianDigits } from '../utils/storeLogic';
import { BasketIcon, CoffeeBeanIcon, CupSizeIcon } from './Icons';
import { ProductStudioImage } from './ProductVisual';

interface ProductDetailPanelProps {
  product: Product;
  quantity: number;
  onChangeQuantity: (next: number) => void;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onBack: () => void;
  backLabel?: string;
}

const SPARK_OFFSETS = [
  { x: -24, y: -18 },
  { x: 0, y: -26 },
  { x: 24, y: -16 },
  { x: -26, y: 14 },
  { x: 24, y: 16 },
  { x: 0, y: 26 },
];

export function ProductDetailPanel({
  product,
  quantity,
  onChangeQuantity,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  onBack,
  backLabel = 'آیتم قبلی',
}: ProductDetailPanelProps) {
  const [addedState, setAddedState] = useState<{ burstId: number; count: number } | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setAddedState(null);
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, [product.id]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleAddClick = () => {
    onAddToCart(product, quantity);
    setAddedState((prev) => ({
      burstId: (prev?.burstId ?? 0) + 1,
      count: quantity,
    }));
    if (resetTimerRef.current) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setAddedState(null);
      resetTimerRef.current = null;
    }, 1500);
  };

  const isAdded = addedState !== null;

  return (
    <section
      id="brew-bar"
      aria-label={`جزئیات ${product.name}`}
      className="relative h-full rounded-[30px] sm:rounded-[34px] bg-gradient-to-b from-[#FCF7F3] via-[#F6ECE4] to-[#EFE0D5] p-4 sm:p-7 shadow-[0_28px_68px_-24px_rgba(78,34,25,0.26)] ring-1 ring-white/85 flex flex-col justify-between overflow-hidden"
    >
      {/* Subtle circular crema studio halos */}
      <div
        className="pointer-events-none absolute -left-12 top-20 w-72 h-72 rounded-full bg-white/45 blur-md"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-14 bottom-24 w-56 h-56 rounded-full bg-[#E6CFC0]/35 blur-sm"
        aria-hidden="true"
      />

      {/* Top Navigation Row: Back (RTL right arrow) / Title / Heart */}
      <div className="relative z-10 flex items-center justify-between gap-3 shrink-0">
        <motion.button
          type="button"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.91 }}
          transition={SOFT_SPRING}
          onClick={onBack}
          aria-label={backLabel}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#EDE0D6] text-[#281812] flex items-center justify-center hover:bg-[#E2D0C3] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219]"
        >
          <ChevronRight className="w-[18px] h-[18px]" />
        </motion.button>

        <div className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h2
              key={product.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: LUXURY_EASE }}
              className="text-[19px] sm:text-[20px] font-bold text-[#281812] text-center truncate"
            >
              {product.name}
            </motion.h2>
          </AnimatePresence>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.9 }}
          transition={SOFT_SPRING}
          onClick={() => onToggleFavorite(product.id)}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite
              ? `حذف ${product.name} از علاقه‌مندی‌ها`
              : `افزودن ${product.name} به علاقه‌مندی‌ها`
          }
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#EDE0D6] text-[#281812] flex items-center justify-center hover:bg-[#E2D0C3] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219]"
        >
          <motion.span
            key={isFavorite ? 'fav-on' : 'fav-off'}
            initial={isFavorite ? { scale: 0.78 } : false}
            animate={{ scale: isFavorite ? [0.8, 1.28, 0.95, 1] : 1 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            className="flex items-center justify-center"
          >
            <Heart
              className={`w-[18px] h-[18px] transition-colors duration-200 ${
                isFavorite ? 'fill-[#4E2219] text-[#4E2219]' : 'text-[#281812]'
              }`}
            />
          </motion.span>
        </motion.button>
      </div>

      {/* Main Split Showcase: Tasting Specs Right + Tall Studio Cup Left (RTL) */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={product.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: LUXURY_EASE }}
          className="relative z-10 grid grid-cols-12 items-center gap-1 my-2 sm:my-4 flex-1 min-h-0"
        >
          {/* Right Poetic Stack & 4 Icon Specs */}
          <motion.div
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.24, ease: LUXURY_EASE }}
            className="col-span-5 flex flex-col justify-between gap-3 sm:gap-5 py-1 sm:py-2"
          >
            <div>
              <div className="space-y-0.5 sm:space-y-1 text-[19px] sm:text-[25px] font-medium leading-[1.25] text-[#281812]">
                {product.poeticWords.map((word, idx) => (
                  <motion.p
                    key={word}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: idx * 0.04, ease: LUXURY_EASE }}
                  >
                    {word}
                  </motion.p>
                ))}
              </div>

              <div className="w-12 sm:w-14 h-[1.5px] bg-[#D8BCA8] my-2.5 sm:my-4" aria-hidden="true" />

              <p className="text-[11.5px] sm:text-[12.5px] leading-[1.6] text-[#553B30] max-w-[155px] sm:max-w-[165px]">
                {product.tastingNotes}
              </p>
            </div>

            <ul className="space-y-2 sm:space-y-3 text-[12px] sm:text-[13px] font-medium text-[#281812]">
              <li className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-5 sm:w-6 flex items-center justify-center text-[#4E2219] shrink-0">
                  <CoffeeBeanIcon className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
                </span>
                <span className="truncate">{product.beanOrIngredient}</span>
              </li>
              <li className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-5 sm:w-6 flex items-center justify-center text-[#4E2219] shrink-0">
                  <MapPin className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" strokeWidth={1.75} />
                </span>
                <span className="truncate">{product.origin}</span>
              </li>
              <li className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-5 sm:w-6 flex items-center justify-center shrink-0">
                  <span className="w-[20px] h-[20px] sm:w-[21px] sm:h-[21px] rounded-full bg-[#4E2219] text-white text-[10px] font-bold flex items-center justify-center">
                    {product.badgeCode}
                  </span>
                </span>
                <span className="truncate">{product.roastOrProfile}</span>
              </li>
              <li className="flex items-center gap-2 sm:gap-2.5">
                <span className="w-5 sm:w-6 flex items-center justify-center text-[#4E2219] shrink-0">
                  <CupSizeIcon className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
                </span>
                <span className="tabular-nums">{product.servingSize}</span>
              </li>
            </ul>
          </motion.div>

          {/* Left Tall Studio Coffee Visual with seamless feathered edges */}
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.28, ease: LUXURY_EASE }}
            whileHover={{ y: -4 }}
            className="col-span-7 flex items-center justify-center -ml-2 sm:-ml-3 h-full min-h-0"
          >
            <div className="relative w-full aspect-[4/5] max-h-[250px] sm:max-h-[360px] flex items-center justify-center overflow-hidden mask-cup-feather">
              <ProductStudioImage
                product={product}
                variant="detail"
                className="w-full h-full object-contain scale-[1.12] mix-blend-multiply transition-transform duration-500 ease-out"
              />
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Bottom Purchase Controls: Stepper Pill -> Caramel Price Pill -> Morphing Animated Add To Cart CTA */}
      <div className="relative z-10 flex flex-col items-center gap-2.5 sm:gap-3.5 pt-1 shrink-0">
        {/* Floating White Quantity Stepper Pill */}
        <div className="inline-flex items-center justify-between gap-7 rounded-full bg-white px-5 py-2 sm:py-2.5 shadow-[0_12px_28px_-10px_rgba(78,34,25,0.22)]">
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            transition={SOFT_SPRING}
            onClick={() => onChangeQuantity(Math.min(24, quantity + 1))}
            aria-label={`افزایش تعداد ${product.name}`}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#281812] hover:bg-[#F5E9E0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219]"
          >
            <Plus className="w-4 h-4" />
          </motion.button>

          <motion.span
            key={quantity}
            data-testid="detail-quantity"
            initial={{ opacity: 0.45, scale: 0.86 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.14, ease: LUXURY_EASE }}
            className="text-[21px] sm:text-[22px] font-bold tabular-nums text-[#24130D] min-w-[2.4ch] text-center select-none"
          >
            {formatPaddedQty(quantity)}
          </motion.span>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            transition={SOFT_SPRING}
            onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
            aria-label={`کاهش تعداد ${product.name}`}
            disabled={quantity <= 1}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#281812] hover:bg-[#F5E9E0] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219]"
          >
            <Minus className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Warm Caramel Price Pill */}
        <motion.div
          key={product.id}
          initial={{ opacity: 0.7, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={QUICK_TRANSITION}
          className="px-7 py-2 sm:py-2.5 rounded-full bg-[#F5C796] text-[#281812] font-bold text-[16px] sm:text-[16.5px] tabular-nums whitespace-nowrap shadow-[0_10px_22px_-12px_rgba(148,96,42,0.5)]"
        >
          {formatPrice(product.price)}
        </motion.div>

        {/* Rich Animated Add To Cart CTA (Replaces Toast with Shimmer + Morphing Checkmark + Spark Burst) */}
        <motion.button
          type="button"
          data-testid="add-to-cart-cta"
          data-added={isAdded ? 'true' : 'false'}
          whileHover={{ y: -1.5 }}
          whileTap={{ scale: 0.96 }}
          animate={
            isAdded
              ? { scale: [0.96, 1.03, 1] }
              : { scale: 1 }
          }
          transition={{ duration: 0.34, ease: LUXURY_EASE }}
          onClick={handleAddClick}
          className={`group relative w-full rounded-full text-white pr-7 pl-2.5 py-2.5 flex items-center justify-between overflow-hidden transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219] focus-visible:ring-offset-2 ${
            isAdded
              ? 'bg-[#2D5A3D] shadow-[0_16px_34px_-10px_rgba(45,90,61,0.68)]'
              : 'bg-[#4E2219] hover:bg-[#3A1710] shadow-[0_16px_34px_-12px_rgba(78,34,25,0.68)]'
          }`}
        >
          {/* Golden Crema Shimmer Sweep on click */}
          <AnimatePresence>
            {addedState && (
              <motion.span
                key={`shimmer-${addedState.burstId}`}
                initial={{ x: '130%', opacity: 0 }}
                animate={{ x: '-140%', opacity: [0, 0.75, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: LUXURY_EASE }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-l from-transparent via-[#F5C796]/45 to-transparent"
              />
            )}
          </AnimatePresence>

          {/* Subtle Bottom Caramel Countdown Bar */}
          {addedState && (
            <motion.span
              key={`bar-${addedState.burstId}`}
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 1.45, ease: 'linear' }}
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 inset-x-6 h-[2.5px] origin-right rounded-full bg-[#F5C796]/80"
            />
          )}

          {/* Animated Label Cross-Slide */}
          <div className="relative z-10 overflow-hidden h-6 flex items-center">
            <AnimatePresence mode="wait" initial={false}>
              {addedState ? (
                <motion.span
                  key={`added-label-${addedState.burstId}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.14, ease: LUXURY_EASE }}
                  className="text-[15px] sm:text-[15.5px] font-bold text-[#FFF9F0] flex items-center gap-1.5"
                >
                  <span>{toPersianDigits(addedState.count)}+ به سبد اضافه شد!</span>
                </motion.span>
              ) : (
                <motion.span
                  key="default-label"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.13, ease: LUXURY_EASE }}
                  className="text-[15px] sm:text-[15.5px] font-semibold"
                >
                  افزودن به سبد خرید
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          {/* Circular Caramel Badge with Morphing Self-Drawing Checkmark & Radial Spark Burst */}
          <span className="relative z-10 w-11 h-11 rounded-full bg-[#F5C796] text-[#4A2017] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
            {/* Radial Golden Sparks Burst */}
            <AnimatePresence>
              {addedState && (
                <span
                  key={`sparks-${addedState.burstId}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  {SPARK_OFFSETS.map((offset, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                      animate={{
                        x: offset.x,
                        y: offset.y,
                        scale: [0, 1.15, 0],
                        opacity: [1, 1, 0],
                      }}
                      transition={{
                        duration: 0.56,
                        delay: idx * 0.02,
                        ease: LUXURY_EASE,
                      }}
                      className="absolute w-1.5 h-1.5 rounded-full bg-[#F5C796]"
                    />
                  ))}
                </span>
              )}
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              {addedState ? (
                <motion.svg
                  key={`check-${addedState.burstId}`}
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-5 h-5 text-[#1F422B]"
                  initial={{ scale: 0.65, rotate: -14 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.15, ease: LUXURY_EASE }}
                  aria-hidden="true"
                >
                  <motion.path
                    d="M5 13l4.2 4.2L19 7.5"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, delay: 0.04, ease: LUXURY_EASE }}
                  />
                </motion.svg>
              ) : (
                <motion.span
                  key="basket-icon"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.12, ease: LUXURY_EASE }}
                  className="flex items-center justify-center"
                >
                  <BasketIcon className="w-[18px] h-[18px]" />
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </motion.button>
      </div>
    </section>
  );
}
