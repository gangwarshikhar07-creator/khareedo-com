import crypto from 'crypto';

/**
 * Generates the expected Razorpay HMAC-SHA256 signature for an order/payment pair.
 */
export function generateRazorpaySignature({ razorpayOrderId, razorpayPaymentId, keySecret }) {
  return crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
}

/**
 * Verifies a Razorpay payment signature in constant time to prevent timing attacks.
 */
export function verifyRazorpaySignature({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  keySecret,
}) {
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !keySecret) {
    return false;
  }

  const expected = generateRazorpaySignature({
    razorpayOrderId,
    razorpayPaymentId,
    keySecret,
  });

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(String(razorpaySignature), 'utf8');

  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Converts rupees to Razorpay's smallest currency unit (paise).
 */
export function toPaise(amountInRupees) {
  return Math.round(Number(amountInRupees) * 100);
}
