import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ASSETS } from '../data/catalog';
import { CartItem, CartSummary, Product } from '../types/store';
import { LUXURY_EASE, QUICK_TRANSITION, SOFT_SPRING } from '../utils/motionPresets';
import { formatPrice, toPersianDigits } from '../utils/storeLogic';
import { BasketIcon } from './Icons';
import { MiniCartItemTile } from './ProductVisual';

interface DiscoverPanelProps {
  featuredProducts: Product[];
  featuredIndex: number;
  onChangeFeaturedIndex: (index: number) => void;
  onNextFeatured: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  cart: CartItem[];
  cartSummary: CartSummary;
  products: Product[];
  favoritesCount: number;
  favoritesOnly: boolean;
  onToggleFavoritesFilter: () => void;
  onOpenCart: () => void;
}

export function DiscoverPanel({
  featuredProducts,
  featuredIndex,
  onChangeFeaturedIndex,
  onNextFeatured,
  onSelectProduct,
  onQuickAdd,
  cart,
  cartSummary,
  products,
  favoritesCount,
  favoritesOnly,
  onToggleFavoritesFilter,
  onOpenCart,
}: DiscoverPanelProps) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [quickAddedId, setQuickAddedId] = useState<string | null>(null);
  const quickTimerRef = useRef<number | null>(null);
  const currentFeatured = featuredProducts[featuredIndex] ?? featuredProducts[0];

  useEffect(() => {
    return () => {
      if (quickTimerRef.current) window.clearTimeout(quickTimerRef.current);
    };
  }, []);

  const handleFeaturedQuickAdd = (product: Product) => {
    onQuickAdd(product);
    setQuickAddedId(product.id);
    if (quickTimerRef.current) window.clearTimeout(quickTimerRef.current);
    quickTimerRef.current = window.setTimeout(() => {
      setQuickAddedId(null);
      quickTimerRef.current = null;
    }, 950);
  };

  const cartPreviewProducts = cart
    .slice(0, 2)
    .map((item) => products.find((p) => p.id === item.productId))
    .filter((p): p is Product => Boolean(p));

  // Velvet Latte's studio composition sits on the right side in its raw file, so we mirror it for RTL.
  // Iced Caramel Brew & Ceremonial Matcha banners are composed natively on the left with clean negative space on the right.
  const shouldFlipBanner = currentFeatured.id === 'velvet-latte';
  const bannerImage = currentFeatured.featuredImage ?? currentFeatured.detailImage;

  return (
    <section
      id="discover"
      aria-label="کشف طعم‌های کافه و منتخب هفته"
      className="relative h-full rounded-[30px] sm:rounded-[34px] bg-gradient-to-b from-[#FCF7F3] via-[#F7EFE9] to-[#EFE3DA] p-5 sm:p-7 shadow-[0_24px_60px_-24px_rgba(78,34,25,0.22)] ring-1 ring-white/80 flex flex-col justify-between gap-5 sm:gap-6"
    >
      {/* Top Lockup + Profile Avatar */}
      <div className="flex items-start justify-between gap-4">
        <div className="leading-none text-right">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: LUXURY_EASE }}
            className="text-[24px] sm:text-[26px] font-medium tracking-[-0.01em] text-[#281812]"
          >
            بهترین
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.04, ease: LUXURY_EASE }}
            className="text-[36px] sm:text-[40px] font-extrabold tracking-[-0.02em] text-[#4E2219] mt-1 leading-none"
          >
            قهوه
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.08, ease: LUXURY_EASE }}
            className="font-script text-[24px] sm:text-[26px] text-[#B97B60] mt-2.5 leading-relaxed select-none"
          >
            صبح‌های دلنشین
          </motion.p>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.93 }}
          transition={SOFT_SPRING}
          onClick={onToggleFavoritesFilter}
          aria-pressed={favoritesOnly}
          aria-label={
            favoritesOnly
              ? `نمایش علاقه‌مندی‌ها (${toPersianDigits(favoritesCount)} مورد). برای نمایش همه کلیک کنید`
              : `فیلتر بر اساس علاقه‌مندی‌ها (${toPersianDigits(favoritesCount)} مورد)`
          }
          title={favoritesOnly ? 'در حال نمایش علاقه‌مندی‌ها' : `علاقه‌مندی‌ها (${toPersianDigits(favoritesCount)})`}
          className={`relative w-12 h-12 rounded-full overflow-hidden shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219] focus-visible:ring-offset-2 ${
            favoritesOnly ? 'ring-2 ring-[#4E2219] ring-offset-2 ring-offset-[#FCF7F3]' : 'ring-2 ring-white shadow-md'
          }`}
        >
          {!avatarFailed ? (
            <img
              src={ASSETS.userAvatar}
              alt="پروفایل کاربر"
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="w-full h-full flex items-center justify-center bg-[#4E2219] text-white text-sm font-semibold">
              س
            </span>
          )}
        </motion.button>
      </div>

      {/* Featured This Week Header + Unified Full-Bleed Editorial Banner Card */}
      <div id="featured" className="space-y-4 flex-1 flex flex-col justify-center">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-[#281812]">
            منتخب این هفته
          </h2>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            transition={SOFT_SPRING}
            onClick={onNextFeatured}
            aria-label="پیشنهاد ویژه بعدی"
            className="w-9 h-9 rounded-full bg-[#4E2219] text-white flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(78,34,25,0.55)] hover:bg-[#3A1710] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219] focus-visible:ring-offset-2"
          >
            <ChevronLeft className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Warm Latte-Beige Featured Card with Seamless Matching Banners for All 3 Slides */}
        <div className="relative rounded-[26px] sm:rounded-[28px] bg-[#DFC0AC] overflow-hidden min-h-[305px] sm:min-h-[355px] shadow-[0_18px_36px_-18px_rgba(78,34,25,0.28)] group flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentFeatured.id}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 14 }}
              transition={{ duration: 0.2, ease: LUXURY_EASE }}
              className="relative h-full min-h-[305px] sm:min-h-[355px]"
            >
              {/* Full-bleed cohesive studio banner across all 3 featured items */}
              {bannerImage && (
                <div className="absolute inset-0">
                  <img
                    src={bannerImage}
                    alt={`${currentFeatured.name} — ${currentFeatured.subtitle}`}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                      shouldFlipBanner
                        ? 'object-right -scale-x-100 group-hover:-scale-x-[1.03] group-hover:scale-y-[1.03]'
                        : 'object-left group-hover:scale-[1.03]'
                    }`}
                  />
                  {/* Subtle right-side matte veil keeping Persian copy razor-sharp */}
                  <div
                    className={`absolute inset-y-0 right-0 bg-gradient-to-l ${
                      shouldFlipBanner
                        ? 'w-[66%] sm:w-[62%] from-[#DFBFAA] via-[#DFBFAA]/92 to-transparent'
                        : 'w-[58%] sm:w-[56%] from-[#DFBFAA]/85 via-[#DFBFAA]/40 to-transparent'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              )}

              {/* Card Foreground Content */}
              <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-between h-full min-h-[305px] sm:min-h-[355px]">
                <button
                  type="button"
                  onClick={() => onSelectProduct(currentFeatured)}
                  aria-label={`مشاهده جزئیات ${currentFeatured.name}`}
                  className="text-right max-w-[52%] sm:max-w-[50%] focus-visible:outline-none focus-visible:underline cursor-pointer"
                >
                  <h3 className="text-[22px] sm:text-[25px] font-extrabold leading-[1.2] text-[#461C14]">
                    {currentFeatured.name}
                  </h3>
                  <p className="text-[12px] sm:text-[12.5px] font-semibold text-[#3B2118] mt-1.5 sm:mt-2">
                    {currentFeatured.subtitle}
                  </p>
                  <p className="text-[12px] sm:text-[12.5px] leading-[1.6] text-[#4E3126] mt-2 sm:mt-2.5 max-w-[146px] sm:max-w-[152px]">
                    {currentFeatured.featuredTagline}
                  </p>
                </button>

                <div className="flex items-center gap-2.5 sm:gap-3 pt-6">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.94 }}
                    transition={SOFT_SPRING}
                    onClick={() => onSelectProduct(currentFeatured)}
                    aria-label={`بررسی ${currentFeatured.name} با قیمت ${formatPrice(currentFeatured.price)}`}
                    className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-white text-[#24130D] font-bold text-[12.5px] sm:text-[13.5px] tabular-nums whitespace-nowrap shadow-[0_8px_20px_-8px_rgba(78,34,25,0.28)] hover:bg-[#FFFBF8] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219]"
                  >
                    {formatPrice(currentFeatured.price)}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.9 }}
                    animate={
                      quickAddedId === currentFeatured.id
                        ? { scale: [0.9, 1.16, 1] }
                        : { scale: 1 }
                    }
                    transition={SOFT_SPRING}
                    onClick={() => handleFeaturedQuickAdd(currentFeatured)}
                    aria-label={`افزودن سریع ${currentFeatured.name} به سبد خرید`}
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#DFC0AC] ${
                      quickAddedId === currentFeatured.id
                        ? 'bg-[#2D5A3D] shadow-[0_10px_22px_-6px_rgba(45,90,61,0.6)]'
                        : 'bg-[#4E2219] hover:bg-[#3A1710] shadow-[0_10px_22px_-6px_rgba(78,34,25,0.6)]'
                    }`}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {quickAddedId === currentFeatured.id ? (
                        <motion.span
                          key="featured-check"
                          initial={{ scale: 0.5, rotate: -20, opacity: 0 }}
                          animate={{ scale: 1, rotate: 0, opacity: 1 }}
                          exit={{ scale: 0.6, opacity: 0 }}
                          transition={SOFT_SPRING}
                        >
                          <Check className="w-[18px] h-[18px]" strokeWidth={2.75} />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="featured-basket"
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.7, opacity: 0 }}
                          transition={QUICK_TRANSITION}
                        >
                          <BasketIcon className="w-[18px] h-[18px]" />
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Carousel Pagination Dots */}
        <div className="flex items-center justify-center gap-2 pt-0.5" role="group" aria-label="اسلایدهای منتخب کافه">
          {featuredProducts.map((product, index) => {
            const active = index === featuredIndex;
            return (
              <motion.button
                key={product.id}
                type="button"
                layout
                transition={SOFT_SPRING}
                onClick={() => onChangeFeaturedIndex(index)}
                aria-label={`نمایش محصول ویژه ${toPersianDigits(index + 1)}: ${product.name}`}
                aria-current={active ? 'true' : undefined}
                className={`h-2 rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219] ${
                  active ? 'w-5 bg-[#4E2219]' : 'w-2 bg-[#D3BAAE] hover:bg-[#AE8E7E]'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Bottom Floating Deep-Espresso Mini Cart Bar */}
      <div className="pt-1">
        <div className="mx-auto w-9 h-1 rounded-full bg-[#D9C7BC] mb-2.5" aria-hidden="true" />
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.985 }}
          transition={SOFT_SPRING}
          onClick={onOpenCart}
          aria-label={`مشاهده سبد خرید با ${toPersianDigits(cartSummary.totalItems)} مورد`}
          className="group w-full rounded-full bg-[#4E2219] text-white pr-3 pl-5 py-2.5 flex items-center justify-between gap-3 shadow-[0_16px_32px_-12px_rgba(78,34,25,0.65)] hover:bg-[#3C1811] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219] focus-visible:ring-offset-2"
        >
          <div className="flex items-center gap-3">
            <motion.span
              key={cartSummary.totalItems}
              initial={{ scale: 0.85 }}
              animate={{ scale: [0.85, 1.14, 1] }}
              transition={QUICK_TRANSITION}
              className="w-10 h-10 rounded-full bg-[#F5C796] text-[#281812] font-bold text-[15px] tabular-nums flex items-center justify-center shrink-0"
            >
              {toPersianDigits(cartSummary.totalItems)}
            </motion.span>
            <div className="text-right leading-tight">
              <p className="text-[14.5px] font-bold text-white">سبد خرید</p>
              <p className="text-[12px] text-[#DEC3B5] tabular-nums mt-0.5">
                {toPersianDigits(cartSummary.totalItems)} مورد
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cartPreviewProducts.map((product) => (
              <MiniCartItemTile key={product.id} product={product} />
            ))}
            <ChevronLeft className="w-4 h-4 text-white/90 mr-1 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5" />
          </div>
        </motion.button>
      </div>
    </section>
  );
}
