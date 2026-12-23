import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateOrderPricing,
  evaluateCoupon,
  FREE_DELIVERY_THRESHOLD,
  STANDARD_DELIVERY_CHARGE,
} from '../src/services/pricingService.js';

test('returns zeroed pricing breakdown for an empty cart', () => {
  const result = calculateOrderPricing([]);
  assert.equal(result.subtotal, 0);
  assert.equal(result.deliveryCharge, 0);
  assert.equal(result.totalAmount, 0);
  assert.equal(result.amountForFreeDelivery, FREE_DELIVERY_THRESHOLD);
});

test('adds standard delivery charge when subtotal is below free delivery threshold', () => {
  const result = calculateOrderPricing([{ mrp: 899, price: 549, quantity: 1 }]);
  assert.equal(result.mrpTotal, 899);
  assert.equal(result.subtotal, 549);
  assert.equal(result.catalogDiscount, 350);
  assert.equal(result.deliveryCharge, STANDARD_DELIVERY_CHARGE);
  assert.equal(result.totalAmount, 549 + STANDARD_DELIVERY_CHARGE);
  assert.equal(result.amountForFreeDelivery, FREE_DELIVERY_THRESHOLD - 549);
});

test('waives delivery charge when subtotal meets or exceeds free delivery threshold', () => {
  const result = calculateOrderPricing([{ mrp: 1999, price: 1299, quantity: 1 }]);
  assert.equal(result.deliveryCharge, 0);
  assert.equal(result.totalAmount, 1299);
  assert.equal(result.amountForFreeDelivery, 0);
});

test('applies percentage coupon with max discount cap accurately', () => {
  const coupon = evaluateCoupon('KHAREEDO10', 25000);
  assert.equal(coupon.applied, true);
  assert.equal(coupon.code, 'KHAREEDO10');
  assert.equal(coupon.discount, 1000); // capped at ₹1,000

  const pricing = calculateOrderPricing([{ mrp: 30000, price: 25000, quantity: 1 }], 'KHAREEDO10');
  assert.equal(pricing.couponDiscount, 1000);
  assert.equal(pricing.totalAmount, 24000);
  assert.equal(pricing.deliveryCharge, 0);
});

test('charges delivery if coupon reduces payable amount below free delivery threshold', () => {
  const pricing = calculateOrderPricing([{ mrp: 1200, price: 1050, quantity: 1 }], 'KHAREEDO10');
  // 10% off 1050 = 105 -> 945 (< 999), so delivery fee applies
  assert.equal(pricing.couponDiscount, 105);
  assert.equal(pricing.deliveryCharge, STANDARD_DELIVERY_CHARGE);
  assert.equal(pricing.totalAmount, 945 + STANDARD_DELIVERY_CHARGE);
});

test('rejects unknown coupon and coupons below minimum subtotal', () => {
  const invalid = evaluateCoupon('FAKE99', 5000);
  assert.equal(invalid.applied, false);
  assert.equal(invalid.discount, 0);

  const tooLow = evaluateCoupon('KHAREEDO200', 800);
  assert.equal(tooLow.applied, false);
  assert.match(tooLow.message, /Add ₹699 more/);
});
