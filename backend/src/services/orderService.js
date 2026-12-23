import crypto from 'crypto';

export const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export const ALLOWED_STATUS_TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

export const CUSTOMER_CANCELLABLE_STATUSES = ['Pending', 'Confirmed'];

export function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `KH-${datePart}-${randomPart}`;
}

export function canTransitionOrderStatus(currentStatus, nextStatus) {
  if (!ORDER_STATUSES.includes(currentStatus) || !ORDER_STATUSES.includes(nextStatus)) {
    return false;
  }
  if (currentStatus === nextStatus) return true;
  return (ALLOWED_STATUS_TRANSITIONS[currentStatus] || []).includes(nextStatus);
}

export function canCustomerCancelOrder(orderStatus) {
  return CUSTOMER_CANCELLABLE_STATUSES.includes(orderStatus);
}
