import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, MapPin, Truck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CartSummary, CheckoutErrors, CheckoutFormValues, OrderReceipt } from '../types/store';
import { LUXURY_EASE, QUICK_TRANSITION, SOFT_SPRING } from '../utils/motionPresets';
import {
  formatPrice,
  formatTotalPrice,
  toPersianDigits,
  validateCheckoutForm,
} from '../utils/storeLogic';

interface CheckoutModalProps {
  isOpen: boolean;
  summary: CartSummary;
  onClose: () => void;
  onConfirmOrder: (values: CheckoutFormValues) => OrderReceipt;
}

const DEFAULT_FORM: CheckoutFormValues = {
  fullName: '',
  email: '',
  address: '',
  city: '',
  paymentMethod: 'card',
};

export function CheckoutModal({
  isOpen,
  summary,
  onClose,
  onConfirmOrder,
}: CheckoutModalProps) {
  const [form, setForm] = useState<CheckoutFormValues>(DEFAULT_FORM);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const handleResetAndClose = useCallback(() => {
    setReceipt(null);
    setErrors({});
    setForm(DEFAULT_FORM);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleResetAndClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleResetAndClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    const confirmed = onConfirmOrder(form);
    setReceipt(confirmed);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: LUXURY_EASE }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleResetAndClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24100A]/55 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.24, ease: LUXURY_EASE }}
            className="relative w-full max-w-lg rounded-[28px] sm:rounded-[32px] bg-[#FAF4EF] text-[#281812] p-5 sm:p-8 shadow-2xl ring-1 ring-white/80 max-h-[90vh] overflow-y-auto"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.9 }}
              transition={SOFT_SPRING}
              onClick={handleResetAndClose}
              aria-label="بستن پنجره پرداخت"
              className="absolute top-5 left-5 w-10 h-10 rounded-full bg-[#EDE0D6] text-[#281812] flex items-center justify-center hover:bg-[#E1CEC0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E2219]"
            >
              <X className="w-4 h-4" />
            </motion.button>

            <AnimatePresence mode="wait" initial={false}>
              {receipt ? (
                <motion.div
                  key="receipt"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.24, ease: LUXURY_EASE }}
                  className="space-y-5 pt-2"
                >
                  <motion.div
                    initial={{ scale: 0.65, opacity: 0 }}
                    animate={{ scale: [0.65, 1.1, 1], opacity: 1 }}
                    transition={{ duration: 0.34, ease: LUXURY_EASE }}
                    className="w-14 h-14 rounded-full bg-[#4E2219] text-[#F5C796] flex items-center justify-center"
                  >
                    <CheckCircle2 className="w-7 h-7" />
                  </motion.div>

                  <div>
                    <p className="text-[13px] font-semibold text-[#4E2219]">
                      سفارش {receipt.orderNumber} ثبت شد
                    </p>
                    <h2
                      id="checkout-modal-title"
                      className="text-[24px] font-extrabold text-[#281812] mt-1"
                    >
                      در حال دم‌آوری سفارش تازه شما
                    </h2>
                    <p className="text-[14px] text-[#5F4438] mt-1.5 leading-relaxed">
                      سپاسگزاریم {receipt.customerName} عزیز. باریستاهای ما در حال آماده‌سازی نوشیدنی‌ها و شیرینی‌های گرم شما برای ارسال به {receipt.address} هستند.
                    </p>
                  </div>

                  <div className="rounded-[22px] bg-white p-5 space-y-3 ring-1 ring-[#E8DACF]">
                    <ul className="space-y-2 text-[14px]">
                      {receipt.items.map((item) => (
                        <li key={item.productId} className="flex items-center justify-between gap-4">
                          <span className="text-[#3C251C]">
                            {toPersianDigits(item.quantity)} × {item.name}
                          </span>
                          <span className="font-semibold tabular-nums">
                            {formatPrice(item.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="h-[1px] bg-[#EDE0D6]" />
                    <div className="flex items-center justify-between text-[13.5px] text-[#6D5247]">
                      <span>هزینه ارسال</span>
                      <span className="tabular-nums">{formatPrice(receipt.deliveryCharge)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[16px] font-extrabold text-[#281812]">
                      <span>مبلغ پرداخت‌شده</span>
                      <span className="tabular-nums">{formatTotalPrice(receipt.totalAmount)}</span>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    transition={SOFT_SPRING}
                    onClick={handleResetAndClose}
                    className="w-full py-3.5 rounded-full bg-[#4E2219] text-white font-semibold text-[15px] hover:bg-[#3A1710] transition-colors cursor-pointer"
                  >
                    بازگشت به منو
                  </motion.button>
                </motion.div>
              ) : (
                <motion.form
                  key="checkout-form"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={QUICK_TRANSITION}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-5"
                >
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#4E2219]">
                      ارسال سریع و تازه از کافه
                    </p>
                    <h2
                      id="checkout-modal-title"
                      className="text-[23px] font-extrabold text-[#281812] mt-0.5"
                    >
                      تکمیل اطلاعات و پرداخت
                    </h2>
                  </div>

                  {/* Order Total Strip */}
                  <div className="rounded-[20px] bg-gradient-to-l from-[#FCEEE3] to-[#F8DAC2] px-5 py-3.5 flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-[#5C3E31]">
                      {toPersianDigits(summary.totalItems)} محصول · ارسال {formatPrice(summary.deliveryCharge)}
                    </span>
                    <span className="text-[16.5px] font-extrabold tabular-nums text-[#281812] shrink-0">
                      {formatTotalPrice(summary.totalAmount)}
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    <div>
                      <label htmlFor="checkout-name" className="block text-[13px] font-semibold text-[#3B241B] mb-1">
                        نام و نام خانوادگی
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
                        placeholder="سارا فرهادی"
                        className="w-full rounded-2xl bg-white px-4 py-2.5 text-[14px] text-[#281812] ring-1 ring-[#E2D1C5] transition-shadow focus:outline-none focus:ring-2 focus:ring-[#4E2219]"
                      />
                      {errors.fullName && (
                        <motion.p
                          role="alert"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={QUICK_TRANSITION}
                          className="mt-1 text-[12px] font-medium text-[#A32419]"
                        >
                          {errors.fullName}
                        </motion.p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="checkout-email" className="block text-[13px] font-semibold text-[#3B241B] mb-1">
                        ایمیل
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        dir="ltr"
                        value={form.email}
                        onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="sara@bettercoffee.ir"
                        className="w-full rounded-2xl bg-white px-4 py-2.5 text-left text-[14px] text-[#281812] ring-1 ring-[#E2D1C5] transition-shadow focus:outline-none focus:ring-2 focus:ring-[#4E2219]"
                      />
                      {errors.email && (
                        <motion.p
                          role="alert"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={QUICK_TRANSITION}
                          className="mt-1 text-[12px] font-medium text-[#A32419]"
                        >
                          {errors.email}
                        </motion.p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label htmlFor="checkout-address" className="block text-[13px] font-semibold text-[#3B241B] mb-1">
                          آدرس تحویل
                        </label>
                        <input
                          id="checkout-address"
                          type="text"
                          value={form.address}
                          onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                          placeholder="خیابان فرشته، پلاک ۲۴"
                          className="w-full rounded-2xl bg-white px-4 py-2.5 text-[14px] text-[#281812] ring-1 ring-[#E2D1C5] transition-shadow focus:outline-none focus:ring-2 focus:ring-[#4E2219]"
                        />
                        {errors.address && (
                          <motion.p
                            role="alert"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={QUICK_TRANSITION}
                            className="mt-1 text-[12px] font-medium text-[#A32419]"
                          >
                            {errors.address}
                          </motion.p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="checkout-city" className="block text-[13px] font-semibold text-[#3B241B] mb-1">
                          شهر
                        </label>
                        <input
                          id="checkout-city"
                          type="text"
                          value={form.city}
                          onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                          placeholder="تهران"
                          className="w-full rounded-2xl bg-white px-4 py-2.5 text-[14px] text-[#281812] ring-1 ring-[#E2D1C5] transition-shadow focus:outline-none focus:ring-2 focus:ring-[#4E2219]"
                        />
                        {errors.city && (
                          <motion.p
                            role="alert"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={QUICK_TRANSITION}
                            className="mt-1 text-[12px] font-medium text-[#A32419]"
                          >
                            {errors.city}
                          </motion.p>
                        )}
                      </div>
                    </div>

                    {/* Payment Method */}
                    <fieldset className="pt-1">
                      <legend className="text-[13px] font-semibold text-[#3B241B] mb-2">
                        شیوه پرداخت
                      </legend>
                      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
                        {[
                          { id: 'card', label: 'کارت بانکی', icon: CreditCard },
                          { id: 'apple-pay', label: 'پرداخت سریع', icon: MapPin },
                          { id: 'cod', label: 'در محل', icon: Truck },
                        ].map(({ id, label, icon: Icon }) => {
                          const active = form.paymentMethod === id;
                          return (
                            <motion.button
                              key={id}
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              transition={SOFT_SPRING}
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  paymentMethod: id as CheckoutFormValues['paymentMethod'],
                                }))
                              }
                              className={`relative px-2 sm:px-3 py-2.5 rounded-2xl text-[11.5px] sm:text-[12.5px] font-semibold flex items-center justify-center gap-1 sm:gap-1.5 transition-colors cursor-pointer ${
                                active
                                  ? 'text-white'
                                  : 'bg-white text-[#4A2E23] ring-1 ring-[#E2D1C5] hover:bg-[#F5E9E0]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="payment-method-pill"
                                  transition={SOFT_SPRING}
                                  className="absolute inset-0 rounded-2xl bg-[#4E2219]"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="relative z-10 flex items-center gap-1 sm:gap-1.5">
                                <Icon className="w-3.5 h-3.5 shrink-0" />
                                <span className="whitespace-nowrap">{label}</span>
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </fieldset>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      transition={SOFT_SPRING}
                      onClick={handleResetAndClose}
                      className="px-5 py-3.5 rounded-full bg-[#EDE0D6] text-[#281812] text-[14px] font-semibold hover:bg-[#E1CEC0] transition-colors cursor-pointer"
                    >
                      انصراف
                    </motion.button>
                    <motion.button
                      type="submit"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      transition={SOFT_SPRING}
                      className="flex-1 py-3.5 rounded-full bg-[#4E2219] text-white text-[14.5px] font-bold shadow-[0_14px_28px_-10px_rgba(78,34,25,0.65)] hover:bg-[#3A1710] transition-colors cursor-pointer"
                    >
                      پرداخت {formatTotalPrice(summary.totalAmount)}
                    </motion.button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
