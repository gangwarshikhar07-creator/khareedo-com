import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canCustomerCancelOrder,
  canTransitionOrderStatus,
  generateOrderNumber,
} from '../src/services/orderService.js';

test('generates unique uppercase Khareedo.com order numbers', () => {
  const num1 = generateOrderNumber();
  const num2 = generateOrderNumber();
  assert.match(num1, /^KH-\d{8}-[A-F0-9]{6}$/);
  assert.notEqual(num1, num2);
});

test('enforces valid order status lifecycle transitions', () => {
  assert.equal(canTransitionOrderStatus('Pending', 'Confirmed'), true);
  assert.equal(canTransitionOrderStatus('Pending', 'Cancelled'), true);
  assert.equal(canTransitionOrderStatus('Confirmed', 'Shipped'), true);
  assert.equal(canTransitionOrderStatus('Shipped', 'Delivered'), true);

  // Invalid backward or skipped transitions
  assert.equal(canTransitionOrderStatus('Pending', 'Delivered'), false);
  assert.equal(canTransitionOrderStatus('Shipped', 'Cancelled'), false);
  assert.equal(canTransitionOrderStatus('Delivered', 'Shipped'), false);
  assert.equal(canTransitionOrderStatus('Cancelled', 'Confirmed'), false);
});

test('allows customer cancellation only for Pending and Confirmed orders', () => {
  assert.equal(canCustomerCancelOrder('Pending'), true);
  assert.equal(canCustomerCancelOrder('Confirmed'), true);
  assert.equal(canCustomerCancelOrder('Shipped'), false);
  assert.equal(canCustomerCancelOrder('Delivered'), false);
  assert.equal(canCustomerCancelOrder('Cancelled'), false);
});
