/**
 * Server-side pricing engine for Khareedo.com.
 * All totals, discounts, and delivery fees are ALWAYS computed on the server
 * from authoritative product prices in MongoDB — never trusted from the client.
 */

export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_CHARGE = 79;

export const COUPONS = {
  KHAREEDO10: {
    code: 'KHAREEDO10',
    description: '10% off on orders above ₹499 (max discount ₹1,000)',
    type: 'percent',
    value: 10,
    minSubtotal: 499,
    maxDiscount: 1000,
  },
  KHAREEDO200: {
    code: 'KHAREEDO200',
    description: 'Flat ₹200 off on orders above ₹1,499',
    type: 'flat',
    value: 200,
    minSubtotal: 1499,
    maxDiscount: 200,
  },
  BIGSAVE15: {
    code: 'BIGSAVE15',
    description: '15% off on orders above ₹2,999 (max discount ₹2,000)',
    type: 'percent',
    value: 15,
    minSubtotal: 2999,
    maxDiscount: 2000,
  },
};

export function roundMoney(amount) {
  return Math.round((Number(amount) + Number.EPSILON) * 100) / 100;
}

export function evaluateCoupon(couponCode, subtotal) {
  const normalized = String(couponCode || '').trim().toUpperCase();
  if (!normalized) {
    return { applied: false, code: '', discount: 0, message: '' };
  }

  const rule = COUPONS[normalized];
  if (!rule) {
    return {
      applied: false,
      code: '',
      discount: 0,
      message: `Coupon "${normalized}" is invalid. Try KHAREEDO10, KHAREEDO200, or BIGSAVE15.`,
    };
  }

  if (subtotal < rule.minSubtotal) {
    return {
      applied: false,
      code: '',
      discount: 0,
      message: `Add ₹${roundMoney(rule.minSubtotal - subtotal)} more to apply ${rule.code}.`,
    };
  }

  const rawDiscount = rule.type === 'percent' ? (subtotal * rule.value) / 100 : rule.value;
  const discount = roundMoney(Math.min(rawDiscount, rule.maxDiscount, subtotal));

  return {
    applied: true,
    code: rule.code,
    discount,
    message: `Coupon ${rule.code} applied! You saved ₹${discount}.`,
  };
}

/**
 * Calculates full order pricing breakdown from validated item objects:
 * items = [{ mrp, price, quantity }]
 */
export function calculateOrderPricing(items, couponCode = '') {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      mrpTotal: 0,
      subtotal: 0,
      catalogDiscount: 0,
      couponCode: '',
      couponDiscount: 0,
      couponMessage: '',
      deliveryCharge: 0,
      gstIncluded: 0,
      totalAmount: 0,
      freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
      amountForFreeDelivery: FREE_DELIVERY_THRESHOLD,
    };
  }

  let mrpTotal = 0;
  let subtotal = 0;

  for (const item of items) {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.price) || 0;
    const mrp = Math.max(Number(item.mrp) || price, price);
    if (qty <= 0 || price <= 0) continue;

    mrpTotal += mrp * qty;
    subtotal += price * qty;
  }

  mrpTotal = roundMoney(mrpTotal);
  subtotal = roundMoney(subtotal);
  const catalogDiscount = roundMoney(Math.max(0, mrpTotal - subtotal));

  const couponResult = evaluateCoupon(couponCode, subtotal);
  const couponDiscount = couponResult.discount;
  const taxableAfterCoupon = roundMoney(Math.max(0, subtotal - couponDiscount));

  const deliveryCharge =
    taxableAfterCoupon === 0 || taxableAfterCoupon >= FREE_DELIVERY_THRESHOLD
      ? 0
      : STANDARD_DELIVERY_CHARGE;

  // Transparently note GST already included inside product MRP/selling prices (18%)
  const gstIncluded = roundMoney(taxableAfterCoupon - taxableAfterCoupon / 1.18);
  const totalAmount = roundMoney(taxableAfterCoupon + deliveryCharge);
  const amountForFreeDelivery =
    taxableAfterCoupon >= FREE_DELIVERY_THRESHOLD
      ? 0
      : roundMoney(FREE_DELIVERY_THRESHOLD - taxableAfterCoupon);

  return {
    mrpTotal,
    subtotal,
    catalogDiscount,
    couponCode: couponResult.code,
    couponDiscount,
    couponMessage: couponResult.message,
    deliveryCharge,
    gstIncluded,
    totalAmount,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    amountForFreeDelivery,
  };
}
