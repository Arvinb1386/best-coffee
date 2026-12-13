import React, { useEffect, useRef, useState } from 'react';
import { Check, Heart } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CATEGORIES } from '../data/catalog';
import { Product, ProductCategory } from '../types/store';
import { LUXURY_EASE, QUICK_TRANSITION, SOFT_SPRING } from '../utils/motionPresets';
import { formatPrice, toPersianDigits } from '../utils/storeLogic';
import { BasketIcon, CategoryIcon } from './Icons';
import { ProductStudioImage } from './ProductVisual';

interface CellarGridProps {
  products: Product[];
  activeCategory: ProductCategory;
  onSelectCategory: (category: ProductCategory) => void;
  selectedProductId: string;
  favoriteIds: string[];
  favoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  onToggleFavorite: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export function CellarGrid({
  products,
  activeCategory,
  onSelectCategory,
  favoriteIds,
  favoritesOnly,
  onToggleFavoritesOnly,
  onToggleFavorite,
  onSelectProduct,
  onQuickAdd,
}: CellarGridProps) {
  const [recentlyAddedIds, setRecentlyAddedIds] = useState<Record<string, boolean>>({});
  const timersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const handleCardQuickAdd = (product: Product) => {
    onQuickAdd(product);
    setRecentlyAddedIds((prev) => ({ ...prev, [product.id]: true }));
    if (timersRef.current[product.id]) {
      window.clearTimeout(timersRef.current[product.id]);
    }
    timersRef.current[product.id] = window.setTimeout(() => {
      setRecentlyAddedIds((prev) => ({ ...prev, [product.id]: false }));
      delete timersRef.current[product.id];
    }, 950);
  };

  return (
    <section id="menu" aria-label="منوی کافه" className="pt-8 sm:pt-14 scroll-mt-24">
      <div className="flex flex-col gap-5 pb-6 border-b border-[#DAC7BC]">
        {/* Header Row: Section Title + Saved Filter */}
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[12.5px] sm:text-[13px] font-medium text-[#7A5648]">
              بار برشته‌کاری و شیرینی
            </p>
            <h2 className="text-[22px] sm:text-[28px] font-extrabold text-[#281812] mt-0.5 sm:mt-1">
              منوی کافه
            </h2>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            transition={SOFT_SPRING}
            onClick={onToggleFavoritesOnly}
            aria-pressed={favoritesOnly}
            className={`px-3.5 sm:px-4 py-2 rounded-full text-[12px] sm:text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219] ${
              favoritesOnly
                ? 'bg-[#4E2219] text-white'
                : 'bg-[#FAF4EF] text-[#4C3025] hover:bg-white ring-1 ring-white/80'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-white' : ''}`} />
            <span>علاقه‌مندی‌ها ({toPersianDigits(favoriteIds.length)})</span>
          </motion.button>
        </div>

        {/* Signature Circular Icon Categories (moved from landing into Café Menu) */}
        <div
          role="tablist"
          aria-label="دسته‌بندی‌های منوی کافه"
          className="grid grid-cols-5 sm:inline-flex sm:items-center gap-1.5 sm:gap-5 self-stretch sm:self-start"
        >
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category.id;
            return (
              <motion.button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.93 }}
                transition={SOFT_SPRING}
                onClick={() => onSelectCategory(category.id)}
                className="group flex flex-col items-center gap-2 cursor-pointer focus-visible:outline-none"
              >
                <span
                  className={`relative w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-full flex items-center justify-center transition-colors duration-200 group-focus-visible:ring-2 group-focus-visible:ring-[#4E2219] group-focus-visible:ring-offset-2 ${
                    isActive
                      ? 'text-white'
                      : 'bg-[#FAF4EF] text-[#4E2219] ring-1 ring-white/85 shadow-[0_6px_16px_-6px_rgba(78,34,25,0.14)] group-hover:bg-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-category-circle"
                      transition={SOFT_SPRING}
                      className="absolute inset-0 rounded-full bg-[#4E2219] shadow-[0_10px_22px_-6px_rgba(78,34,25,0.55)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex items-center justify-center">
                    <CategoryIcon category={category.id} className="w-[20px] h-[20px] sm:w-[22px] sm:h-[22px]" />
                  </span>
                </span>
                <span
                  className={`text-[10.5px] sm:text-[12px] leading-tight text-center whitespace-nowrap transition-colors duration-200 ${
                    isActive ? 'font-bold text-[#281812]' : 'font-medium text-[#664C41]'
                  }`}
                >
                  {category.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {products.length === 0 ? (
          <motion.div
            key="empty-menu"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={QUICK_TRANSITION}
            className="mt-6 sm:mt-8 rounded-[28px] bg-[#FAF4EF] p-8 sm:p-10 text-center ring-1 ring-white/80"
          >
            <p className="text-[16px] sm:text-[17px] font-bold text-[#281812]">
              محصولی با این فیلتر پیدا نشد.
            </p>
            <p className="text-[13.5px] sm:text-[14px] text-[#6D5247] mt-1.5">
              دسته‌بندی یا فیلتر علاقه‌مندی‌ها را بازنشانی کنید تا کل منوی قهوه و شیرینی نمایش داده شود.
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={SOFT_SPRING}
              onClick={() => {
                onSelectCategory('all');
                if (favoritesOnly) onToggleFavoritesOnly();
              }}
              className="mt-5 px-6 py-2.5 rounded-full bg-[#4E2219] text-white text-[13.5px] font-semibold hover:bg-[#3A1710] transition-colors cursor-pointer"
            >
              نمایش همه محصولات
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key={`menu-grid-${activeCategory}-${favoritesOnly ? 'fav' : 'all'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: LUXURY_EASE }}
            className="mt-5 sm:mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            {products.map((product, index) => {
              const isFav = favoriteIds.includes(product.id);

              return (
                <motion.article
                  key={product.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -3 }}
                  transition={{
                    duration: 0.22,
                    delay: Math.min(index * 0.03, 0.12),
                    ease: LUXURY_EASE,
                  }}
                  className="group rounded-[20px] sm:rounded-[22px] bg-[#FAF4EF] border border-[#E3D1C5] hover:border-[#C8AA98] p-2.5 sm:p-3.5 flex flex-col justify-between transition-[border-color,box-shadow] duration-200 shadow-[0_10px_26px_-18px_rgba(78,34,25,0.2)] hover:shadow-[0_18px_36px_-18px_rgba(78,34,25,0.28)]"
                >
                  {/* Compact Full-Bleed Studio Photo Frame */}
                  <div className="relative rounded-[14px] sm:rounded-[16px] bg-[#F1E4DA] aspect-[5/4] overflow-hidden flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      aria-label={`مشاهده جزئیات ${product.name}`}
                      className="w-full h-full flex items-center justify-center cursor-pointer focus-visible:outline-none"
                    >
                      <ProductStudioImage
                        product={product}
                        variant="card"
                        className="w-full h-full object-cover object-center transition-transform duration-400 ease-out group-hover:scale-105"
                      />
                    </button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.88 }}
                      transition={SOFT_SPRING}
                      onClick={() => onToggleFavorite(product.id)}
                      aria-pressed={isFav}
                      aria-label={
                        isFav
                          ? `حذف ${product.name} از علاقه‌مندی‌ها`
                          : `افزودن ${product.name} به علاقه‌مندی‌ها`
                      }
                      className="absolute top-2 left-2 w-8 h-8 rounded-full bg-white/88 backdrop-blur-sm text-[#281812] flex items-center justify-center hover:bg-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219]"
                    >
                      <motion.span
                        key={isFav ? 'card-fav-on' : 'card-fav-off'}
                        animate={{ scale: isFav ? [0.8, 1.25, 1] : 1 }}
                        transition={QUICK_TRANSITION}
                        className="flex items-center justify-center"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 transition-colors ${
                            isFav ? 'fill-[#4E2219] text-[#4E2219]' : 'text-[#614337]'
                          }`}
                        />
                      </motion.span>
                    </motion.button>
                  </div>

                  {/* Compact Metadata & Actions */}
                  <div className="pt-2.5 sm:pt-3 flex flex-col gap-2 sm:gap-2.5 flex-1 justify-between">
                    <div className="min-w-0">
                      <p className="text-[10.5px] sm:text-[11px] text-[#7A594B] font-medium truncate">
                        {product.shortCategory} · {product.origin}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="mt-0.5 block w-full text-right text-[14px] sm:text-[15.5px] font-bold text-[#281812] hover:text-[#4E2219] transition-colors truncate cursor-pointer focus-visible:outline-none focus-visible:underline"
                      >
                        {product.name}
                      </button>
                      <p className="text-[11px] sm:text-[12px] text-[#61473C] mt-0.5 line-clamp-1 sm:line-clamp-2 leading-relaxed">
                        {product.tastingNotes}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-[#EAE0D7]">
                      <span className="text-[12px] sm:text-[13.5px] font-extrabold tabular-nums text-[#281812] whitespace-nowrap">
                        {formatPrice(product.price)}
                      </span>

                      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          transition={SOFT_SPRING}
                          onClick={() => onSelectProduct(product)}
                          className="hidden sm:inline-flex px-2.5 py-1.5 rounded-full text-[11.5px] font-semibold text-[#4E2219] hover:bg-[#EFE2D8] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219]"
                        >
                          جزئیات
                        </motion.button>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.9 }}
                          animate={
                            recentlyAddedIds[product.id]
                              ? { scale: [0.9, 1.15, 1] }
                              : { scale: 1 }
                          }
                          transition={SOFT_SPRING}
                          onClick={() => handleCardQuickAdd(product)}
                          aria-label={`افزودن ${product.name} به سبد خرید`}
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219] focus-visible:ring-offset-2 ${
                            recentlyAddedIds[product.id]
                              ? 'bg-[#2D5A3D]'
                              : 'bg-[#4E2219] hover:bg-[#3A1710]'
                          }`}
                        >
                          <AnimatePresence mode="wait" initial={false}>
                            {recentlyAddedIds[product.id] ? (
                              <motion.span
                                key="card-check"
                                initial={{ scale: 0.5, rotate: -18, opacity: 0 }}
                                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                                exit={{ scale: 0.6, opacity: 0 }}
                                transition={SOFT_SPRING}
                              >
                                <Check className="w-3.5 h-3.5" strokeWidth={2.75} />
                              </motion.span>
                            ) : (
                              <motion.span
                                key="card-basket"
                                initial={{ scale: 0.75, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.75, opacity: 0 }}
                                transition={QUICK_TRANSITION}
                              >
                                <BasketIcon className="w-3.5 h-3.5" />
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
