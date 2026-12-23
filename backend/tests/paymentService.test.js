import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateRazorpaySignature,
  toPaise,
  verifyRazorpaySignature,
} from '../src/services/paymentService.js';

const SECRET = 'rzp_test_secret_example_12345';

test('verifies a valid Razorpay HMAC-SHA256 signature', () => {
  const razorpayOrderId = 'order_Test123456';
  const razorpayPaymentId = 'pay_Test987654';
  const razorpaySignature = generateRazorpaySignature({
    razorpayOrderId,
    razorpayPaymentId,
    keySecret: SECRET,
  });

  const isValid = verifyRazorpaySignature({
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    keySecret: SECRET,
  });

  assert.equal(isValid, true);
});

test('rejects tampered payment ID or mismatched secret', () => {
  const signature = generateRazorpaySignature({
    razorpayOrderId: 'order_Test123456',
    razorpayPaymentId: 'pay_Original',
    keySecret: SECRET,
  });

  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: 'order_Test123456',
      razorpayPaymentId: 'pay_Tampered',
      razorpaySignature: signature,
      keySecret: SECRET,
    }),
    false
  );

  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: 'order_Test123456',
      razorpayPaymentId: 'pay_Original',
      razorpaySignature: signature,
      keySecret: 'wrong_secret',
    }),
    false
  );
});

test('rejects empty or malformed signature fields safely', () => {
  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: 'order_Test123',
      razorpayPaymentId: 'pay_Test123',
      razorpaySignature: '',
      keySecret: SECRET,
    }),
    false
  );
  assert.equal(
    verifyRazorpaySignature({
      razorpayOrderId: 'order_Test123',
      razorpayPaymentId: 'pay_Test123',
      razorpaySignature: 'short',
      keySecret: SECRET,
    }),
    false
  );
});

test('converts rupees to integer paise cleanly', () => {
  assert.equal(toPaise(1299), 129900);
  assert.equal(toPaise(499.99), 49999);
  assert.equal(toPaise(19.9), 1990);
});
