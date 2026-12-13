import {
  CartItem,
  CartSummary,
  CheckoutErrors,
  CheckoutFormValues,
  OrderReceipt,
  Product,
  ProductCategory,
} from '../types/store';

export const STANDARD_DELIVERY_CHARGE = 30000;

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatPrice(amount: number): string {
  const formatted = new Intl.NumberFormat('fa-IR').format(Math.round(amount));
  return `${formatted} تومان`;
}

export function formatTotalPrice(amount: number): string {
  return formatPrice(amount);
}

export function formatPaddedQty(quantity: number): string {
  return toPersianDigits(String(Math.max(1, quantity)).padStart(2, '0'));
}

export function filterProducts(
  products: Product[],
  category: ProductCategory,
  favoritesOnly = false,
  favoriteIds: string[] = []
): Product[] {
  return products.filter((product) => {
    const matchesCategory = category === 'all' || product.category === category;
    const matchesFavorite = !favoritesOnly || favoriteIds.includes(product.id);
    return matchesCategory && matchesFavorite;
  });
}

export function addItemToCart(
  cart: CartItem[],
  productId: string,
  quantityToAdd = 1
): CartItem[] {
  const safeAdd = Math.max(1, Math.floor(quantityToAdd));
  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    return cart.map((item) =>
      item.productId === productId
        ? { ...item, quantity: Math.min(99, item.quantity + safeAdd) }
        : item
    );
  }
  return [...cart, { productId, quantity: Math.min(99, safeAdd) }];
}

export function updateCartQuantity(
  cart: CartItem[],
  productId: string,
  delta: number
): CartItem[] {
  return cart
    .map((item) =>
      item.productId === productId
        ? { ...item, quantity: Math.min(99, item.quantity + delta) }
        : item
    )
    .filter((item) => item.quantity > 0);
}

export function removeCartItem(cart: CartItem[], productId: string): CartItem[] {
  return cart.filter((item) => item.productId !== productId);
}

export function calculateCartSummary(
  cart: CartItem[],
  products: Product[],
  deliveryRate = STANDARD_DELIVERY_CHARGE
): CartSummary {
  const productMap = new Map(products.map((p) => [p.id, p]));
  let subtotal = 0;
  let totalItems = 0;
  let distinctItems = 0;

  for (const item of cart) {
    const product = productMap.get(item.productId);
    if (!product || item.quantity <= 0) continue;
    subtotal += product.price * item.quantity;
    totalItems += item.quantity;
    distinctItems += 1;
  }

  const deliveryCharge = totalItems > 0 ? deliveryRate : 0;
  const totalAmount = subtotal + deliveryCharge;

  return {
    subtotal,
    deliveryCharge,
    totalAmount,
    totalItems,
    distinctItems,
  };
}

export function validateCheckoutForm(values: CheckoutFormValues): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!values.fullName.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'لطفاً نام و نام خانوادگی خود را وارد کنید.';
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim() || !emailPattern.test(values.email.trim())) {
    errors.email = 'لطفاً یک ایمیل معتبر وارد کنید.';
  }
  if (!values.address.trim() || values.address.trim().length < 5) {
    errors.address = 'لطفاً آدرس تحویل را دقیق وارد کنید.';
  }
  if (!values.city.trim() || values.city.trim().length < 2) {
    errors.city = 'لطفاً نام شهر را وارد کنید.';
  }
  return errors;
}

export function buildOrderReceipt(
  cart: CartItem[],
  products: Product[],
  formValues: CheckoutFormValues,
  orderSequence = 2048
): OrderReceipt {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const items = cart
    .map((item) => {
      const product = productMap.get(item.productId);
      if (!product || item.quantity <= 0) return null;
      return {
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        lineTotal: product.price * item.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const summary = calculateCartSummary(cart, products);

  return {
    orderNumber: `BC-${toPersianDigits(orderSequence)}`,
    placedAt: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
    customerName: formValues.fullName.trim(),
    address: `${formValues.city.trim()}، ${formValues.address.trim()}`,
    paymentMethod: formValues.paymentMethod,
    items,
    subtotal: summary.subtotal,
    deliveryCharge: summary.deliveryCharge,
    totalAmount: summary.totalAmount,
  };
}

export function getNextIndex(currentIndex: number, length: number, step: 1 | -1): number {
  if (length <= 0) return 0;
  return (currentIndex + step + length) % length;
}
