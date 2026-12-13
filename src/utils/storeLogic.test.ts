import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_CART, PRODUCTS } from '../data/catalog';
import {
  addItemToCart,
  buildOrderReceipt,
  calculateCartSummary,
  filterProducts,
  formatPaddedQty,
  formatPrice,
  getNextIndex,
  removeCartItem,
  toPersianDigits,
  updateCartQuantity,
  validateCheckoutForm,
} from './storeLogic';

test('initial Persian café cart totals equal 500,000 Toman including delivery', () => {
  const summary = calculateCartSummary(INITIAL_CART, PRODUCTS);
  assert.equal(summary.subtotal, 470000);
  assert.equal(summary.deliveryCharge, 30000);
  assert.equal(summary.totalAmount, 500000);
  assert.equal(summary.totalItems, 3);
  assert.ok(formatPrice(summary.totalAmount).includes('تومان'));
});

test('empty cart sets delivery charge and total to zero', () => {
  const summary = calculateCartSummary([], PRODUCTS);
  assert.equal(summary.subtotal, 0);
  assert.equal(summary.deliveryCharge, 0);
  assert.equal(summary.totalAmount, 0);
  assert.equal(summary.totalItems, 0);
});

test('addItemToCart increments existing drink quantity and appends new items', () => {
  const updated = addItemToCart(INITIAL_CART, 'velvet-latte', 2);
  const latte = updated.find((i) => i.productId === 'velvet-latte');
  assert.equal(latte?.quantity, 3);

  const withMatcha = addItemToCart(updated, 'ceremonial-matcha', 1);
  assert.equal(withMatcha.length, 4);
  assert.equal(calculateCartSummary(withMatcha, PRODUCTS).totalItems, 6);
});

test('updateCartQuantity removes item when decremented to zero', () => {
  const updated = updateCartQuantity(INITIAL_CART, 'butter-croissant', -1);
  assert.equal(updated.length, 2);
  assert.equal(updated.some((i) => i.productId === 'butter-croissant'), false);
  assert.equal(calculateCartSummary(updated, PRODUCTS).totalAmount, 380000);
});

test('removeCartItem deletes matching menu item cleanly', () => {
  const updated = removeCartItem(INITIAL_CART, 'iced-caramel-brew');
  assert.equal(updated.length, 2);
  assert.equal(calculateCartSummary(updated, PRODUCTS).totalAmount, 335000);
});

test('filterProducts filters by café category and favorites accurately', () => {
  const espressos = filterProducts(PRODUCTS, 'espresso');
  assert.equal(espressos.length, 2);
  assert.equal(espressos.every((p) => p.category === 'espresso'), true);

  const favEspresso = filterProducts(PRODUCTS, 'espresso', true, ['velvet-latte']);
  assert.equal(favEspresso.length, 1);
  assert.equal(favEspresso[0].id, 'velvet-latte');
});

test('validateCheckoutForm rejects invalid input with Persian messages and accepts valid input', () => {
  const invalid = validateCheckoutForm({
    fullName: '',
    email: 'invalid-email',
    address: '12',
    city: '',
    paymentMethod: 'card',
  });
  assert.ok(invalid.fullName);
  assert.ok(invalid.email);
  assert.ok(invalid.address);
  assert.ok(invalid.city);

  const valid = validateCheckoutForm({
    fullName: 'سارا نوری',
    email: 'sara@bettercoffee.ir',
    address: 'خیابان ولیعصر، کوچه بهار، پلاک ۱۸',
    city: 'تهران',
    paymentMethod: 'card',
  });
  assert.deepEqual(valid, {});
});

test('buildOrderReceipt creates itemized Persian receipt matching totals', () => {
  const receipt = buildOrderReceipt(
    INITIAL_CART,
    PRODUCTS,
    {
      fullName: 'سارا نوری',
      email: 'sara@bettercoffee.ir',
      address: 'خیابان ولیعصر، پلاک ۱۸',
      city: 'تهران',
      paymentMethod: 'card',
    },
    2050
  );
  assert.equal(receipt.orderNumber, 'BC-۲۰۵۰');
  assert.equal(receipt.items.length, 3);
  assert.equal(receipt.totalAmount, 500000);
});

test('Persian digit formatting and carousel helpers behave deterministically', () => {
  assert.equal(formatPaddedQty(2), '۰۲');
  assert.equal(toPersianDigits(12), '۱۲');
  assert.equal(getNextIndex(0, 3, -1), 2);
  assert.equal(getNextIndex(2, 3, 1), 0);
});
