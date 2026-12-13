import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ASSETS } from '../data/catalog';
import { CartItem, CartSummary, Product } from '../types/store';
import { LUXURY_EASE, QUICK_TRANSITION, SOFT_SPRING } from '../utils/motionPresets';
import { formatPrice, formatTotalPrice, toPersianDigits } from '../utils/storeLogic';
import { CartItemThumb } from './ProductVisual';

interface CartPanelProps {
  cart: CartItem[];
  products: Product[];
  summary: CartSummary;
  highlighted?: boolean;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onMakePayment: () => void;
  onExploreMenu: () => void;
  showBackButton?: boolean;
  onBack?: () => void;
}

export function CartPanel({
  cart,
  products,
  summary,
  highlighted = false,
  onUpdateQty,
  onRemoveItem,
  onSelectProduct,
  onMakePayment,
  onExploreMenu,
  showBackButton = false,
  onBack,
}: CartPanelProps) {
  const [beansFailed, setBeansFailed] = useState(false);

  const resolvedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is { productId: string; quantity: number; product: Product } => entry !== null);

  return (
    <aside
      id="cart-panel"
      aria-label="سبد خرید"
      className={`h-full rounded-[30px] sm:rounded-[34px] bg-[#FAF4EF] p-3 sm:p-4 shadow-[0_24px_60px_-24px_rgba(78,34,25,0.24)] transition-all duration-300 flex flex-col justify-between ${
        highlighted ? 'ring-2 ring-[#4E2219]' : 'ring-1 ring-white/85'
      }`}
    >
      {/* Top Light Crema Cart Header */}
      <div className="flex items-center justify-between px-2.5 sm:px-3 pt-2 pb-3.5 sm:pt-2.5 sm:pb-4">
        <div className="flex items-center gap-2.5">
          {showBackButton && onBack && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.91 }}
              transition={SOFT_SPRING}
              onClick={onBack}
              aria-label="بازگشت به منو"
              className="w-10 h-10 rounded-full bg-[#EDE0D6] text-[#281812] flex items-center justify-center hover:bg-[#E2D0C3] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219]"
            >
              <ChevronRight className="w-[18px] h-[18px]" />
            </motion.button>
          )}
          <h2 className="text-[20px] sm:text-[22px] font-bold text-[#281812]">
            سبد خرید
          </h2>
        </div>

        <motion.span
          key={summary.totalItems}
          initial={{ scale: 0.85 }}
          animate={{ scale: [0.85, 1.15, 1] }}
          transition={QUICK_TRANSITION}
          data-testid="cart-badge-count"
          aria-label={`${toPersianDigits(summary.totalItems)} مورد در سبد خرید`}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#F5C796] text-[#281812] font-bold text-[16px] sm:text-[17px] tabular-nums flex items-center justify-center shadow-[0_8px_18px_-10px_rgba(163,104,42,0.55)]"
        >
          {toPersianDigits(summary.totalItems)}
        </motion.span>
      </div>

      {/* Deep Espresso Rounded Cart Sheet */}
      <div className="rounded-[24px] sm:rounded-[28px] bg-[#4E2219] text-white px-3.5 sm:px-4 pt-3 pb-4 flex flex-col justify-between flex-1 gap-4">
        {/* Top Grabber Pill */}
        <div className="mx-auto w-10 h-1 rounded-full bg-[#926252]" aria-hidden="true" />

        {/* Item List or Animated Empty State (without popLayout click interception) */}
        {resolvedItems.length === 0 ? (
          <motion.div
            key="empty-cart"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22, ease: LUXURY_EASE }}
            className="py-12 px-4 text-center flex flex-col items-center justify-center gap-3 flex-1"
          >
            <div className="w-14 h-14 rounded-full bg-[#6A3528] flex items-center justify-center text-[#F5C796]">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <h3 className="text-[16.5px] font-semibold text-white">سبد خرید شما خالی است</h3>
            <p className="text-[13px] leading-relaxed text-[#E0C5B8] max-w-[220px]">
              یک قهوه تازه‌دم، کلد برو یا شیرینی گرم از منوی کافه انتخاب کنید.
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              transition={SOFT_SPRING}
              onClick={onExploreMenu}
              className="mt-2 px-5 py-2.5 rounded-full bg-white text-[#4E2219] text-[13px] font-bold hover:bg-[#FFF9F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C796]"
            >
              مشاهده منوی کافه
            </motion.button>
          </motion.div>
        ) : (
          <ul
            aria-label="آیتم‌های سبد خرید"
            className="space-y-4 max-h-[340px] overflow-y-auto overflow-x-hidden pr-0.5 flex-1"
          >
            <AnimatePresence initial={false}>
              {resolvedItems.map(({ product, quantity }) => (
                <motion.li
                  key={product.id}
                  layout="position"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -24, height: 0, marginTop: 0, marginBottom: 0 }}
                  transition={{ duration: 0.2, ease: LUXURY_EASE }}
                  className="flex items-start justify-between gap-2.5 overflow-hidden"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.95 }}
                      transition={SOFT_SPRING}
                      onClick={() => onSelectProduct(product)}
                      aria-label={`مشاهده جزئیات ${product.name}`}
                      className="shrink-0 rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C796] cursor-pointer"
                    >
                      <CartItemThumb product={product} />
                    </motion.button>

                    <div className="min-w-0 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-right text-[13.5px] sm:text-[14.5px] font-bold leading-snug text-white hover:text-[#F5C796] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
                      >
                        {product.name}
                      </button>
                      <p className="text-[11px] sm:text-[11.5px] text-[#DEC0B2] mt-0.5 truncate">
                        {product.shortCategory} · {product.origin}
                      </p>

                      {/* Dark Espresso Stepper Pill */}
                      <div className="inline-flex items-center gap-2 sm:gap-2.5 mt-2 rounded-full bg-[#33140D] px-2 py-1">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.84 }}
                          transition={SOFT_SPRING}
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label={`افزایش تعداد ${product.name}`}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-white/90 hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C796]"
                        >
                          <Plus className="w-3 h-3" />
                        </motion.button>

                        <motion.span
                          key={quantity}
                          initial={{ opacity: 0.5, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.14, ease: LUXURY_EASE }}
                          className="text-[12.5px] sm:text-[13px] font-semibold tabular-nums text-white min-w-[1.5ch] text-center select-none"
                        >
                          {toPersianDigits(quantity)}
                        </motion.span>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.84 }}
                          transition={SOFT_SPRING}
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label={`کاهش تعداد ${product.name}`}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-white/90 hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C796]"
                        >
                          <Minus className="w-3 h-3" />
                        </motion.button>
                      </div>
                    </div>
                  </div>

                  {/* Price Pill + Circular Delete Button */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <motion.span
                      key={quantity}
                      initial={{ scale: 0.94 }}
                      animate={{ scale: 1 }}
                      transition={QUICK_TRANSITION}
                      className="px-2.5 sm:px-3 py-1.5 rounded-full bg-white text-[#24130D] font-bold text-[11px] sm:text-[12px] tabular-nums whitespace-nowrap shadow-sm"
                    >
                      {formatPrice(product.price * quantity)}
                    </motion.span>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.88 }}
                      transition={SOFT_SPRING}
                      onClick={() => onRemoveItem(product.id)}
                      aria-label={`حذف ${product.name} از سبد خرید`}
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#734031] text-white/90 flex items-center justify-center hover:bg-[#8B503F] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C796]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}

        {/* Warm Crema-Peach Summary Card (RTL: text right, roasted beans feathered on left) */}
        <div className="relative rounded-[22px] bg-gradient-to-l from-[#FCEEE3] via-[#FBE3D0] to-[#F8DAC2] text-[#281812] p-3.5 sm:p-4 overflow-hidden min-h-[120px] sm:min-h-[128px] flex items-center">
          <div className="relative z-10 w-[66%] sm:w-[64%] space-y-2 sm:space-y-2.5 text-right">
            <div className="flex items-center justify-between gap-2 text-[12px] sm:text-[12.5px]">
              <span className="text-[#5E4135] font-medium">هزینه ارسال</span>
              <span className="font-semibold tabular-nums text-[#281812] whitespace-nowrap">
                {formatPrice(summary.deliveryCharge)}
              </span>
            </div>

            <div className="h-[1px] bg-[#E5C5AE]" aria-hidden="true" />

            <div>
              <p className="text-[11.5px] sm:text-[12px] text-[#6D4E40] font-medium">مبلغ قابل پرداخت</p>
              <motion.p
                key={summary.totalAmount}
                initial={{ opacity: 0.7, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={QUICK_TRANSITION}
                data-testid="cart-total-amount"
                className="text-[17.5px] sm:text-[20px] font-extrabold tabular-nums text-[#24130D] mt-0.5 whitespace-nowrap"
              >
                {formatTotalPrice(summary.totalAmount)}
              </motion.p>
            </div>
          </div>

          {/* Left Decorative Roasted Coffee Beans feathered cleanly into peach */}
          {!beansFailed && (
            <div className="pointer-events-none absolute -left-2 -top-2 -bottom-2 w-[46%] flex items-center justify-start mask-beans-feather-rtl">
              <img
                src={ASSETS.roastedCoffeeBeans}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={() => setBeansFailed(true)}
                className="w-full h-full object-cover object-center mix-blend-multiply scale-105"
              />
            </div>
          )}
        </div>

        {/* Full-Width White Make Payment CTA */}
        <motion.button
          type="button"
          whileHover={resolvedItems.length > 0 ? { y: -1.5 } : undefined}
          whileTap={resolvedItems.length > 0 ? { scale: 0.985 } : undefined}
          transition={SOFT_SPRING}
          onClick={onMakePayment}
          disabled={resolvedItems.length === 0}
          className="group w-full rounded-full bg-white text-[#24130D] pr-6 pl-2 py-2 flex items-center justify-between shadow-[0_14px_28px_-12px_rgba(36,15,10,0.45)] hover:bg-[#FFF9F4] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C796]"
        >
          <span className="text-[15px] font-bold">
            پرداخت و ثبت سفارش
          </span>
          <span className="w-11 h-11 rounded-full bg-[#F5C796] text-[#281812] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5">
            <ChevronLeft className="w-[18px] h-[18px]" />
          </span>
        </motion.button>
      </div>
    </aside>
  );
}
