import { env, isRazorpayConfigured, isUpiConfigured } from '../config/env.js';
import { getRazorpayClient } from '../config/razorpay.js';
import { Cart } from '../models/Cart.js';
import { Order } from '../models/Order.js';
import { Payment } from '../models/Payment.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { isValidObjectId, validateAddressPayload } from '../utils/validators.js';
import { calculateOrderPricing } from '../services/pricingService.js';
import { toPaise, verifyRazorpaySignature } from '../services/paymentService.js';
import { reserveInventory, restoreInventory } from '../services/inventoryService.js';
import { canCustomerCancelOrder, generateOrderNumber } from '../services/orderService.js';

/**
 * Helper: validates shipping address from saved addressId or inline payload.
 */
async function resolveShippingAddress(userId, shippingAddressId, inlineAddress) {
  if (shippingAddressId) {
    const user = await User.findById(userId);
    const saved = user?.addresses.id(shippingAddressId);
    if (!saved) {
      throw new ApiError(400, 'Selected shipping address was not found.');
    }
    return {
      label: saved.label,
      fullName: saved.fullName,
      phone: saved.phone,
      street: saved.street,
      landmark: saved.landmark || '',
      city: saved.city,
      state: saved.state,
      postalCode: saved.postalCode,
      country: saved.country || 'India',
    };
  }

  const validationError = validateAddressPayload(inlineAddress);
  if (validationError) {
    throw new ApiError(400, validationError);
  }

  return {
    label: ['Home', 'Work', 'Other'].includes(inlineAddress.label) ? inlineAddress.label : 'Home',
    fullName: String(inlineAddress.fullName).trim(),
    phone: String(inlineAddress.phone).trim(),
    street: String(inlineAddress.street).trim(),
    landmark: String(inlineAddress.landmark || '').trim(),
    city: String(inlineAddress.city).trim(),
    state: String(inlineAddress.state).trim(),
    postalCode: String(inlineAddress.postalCode).trim(),
    country: String(inlineAddress.country || 'India').trim(),
  };
}

/**
 * Helper: loads authoritative product prices from MongoDB for the user's cart.
 */
async function prepareOrderFromCart(userId, requestedCouponCode) {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Your cart is empty. Add items before checking out.');
  }

  const orderItems = [];
  for (const cartItem of cart.items) {
    const product = cartItem.product;
    if (!product || !product.isActive) {
      throw new ApiError(400, 'One of the products in your cart is no longer available.');
    }
    if (product.stock < cartItem.quantity) {
      throw new ApiError(
        409,
        `Only ${product.stock} unit(s) left for "${product.name}". Please update your cart quantity.`
      );
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      brand: product.brand,
      image: product.images?.[0] || '',
      sku: product.sku,
      mrp: product.mrp,
      price: product.price,
      quantity: cartItem.quantity,
      lineTotal: Math.round(product.price * cartItem.quantity * 100) / 100,
    });
  }

  const effectiveCoupon = requestedCouponCode !== undefined ? requestedCouponCode : cart.couponCode;
  const pricing = calculateOrderPricing(orderItems, effectiveCoupon);

  return { cart, orderItems, pricing };
}

export const getPaymentConfig = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    razorpayConfigured: isRazorpayConfigured(),
    razorpayKeyId: isRazorpayConfigured() ? env.razorpayKeyId : '',
    upiConfigured: isUpiConfigured(),
    upiId: isUpiConfigured() ? env.upiId : '',
    upiPayeeName: env.upiPayeeName || 'Khareedo.com',
    upiQrImageUrl: isUpiConfigured() ? env.upiQrImageUrl : '',
    currency: 'INR',
    codAvailable: true,
  });
});

/**
 * POST /api/orders/checkout
 * Creates an order with Cash on Delivery, direct UPI QR (with UTR), OR initializes a Razorpay order.
 * Supports `idempotencyKey` to prevent accidental duplicate orders on double-clicks/retries.
 */
export const createOrder = asyncHandler(async (req, res) => {
  const {
    shippingAddressId,
    shippingAddress: inlineAddress,
    paymentMethod,
    couponCode,
    idempotencyKey,
    upiTransactionId,
  } = req.body;

  if (!['COD', 'RAZORPAY', 'UPI_QR'].includes(paymentMethod)) {
    throw new ApiError(400, 'Please choose a valid payment method (Razorpay, UPI QR, or Cash on Delivery).');
  }

  // Prevent duplicate orders if the same checkout request is retried
  const normalizedKey = idempotencyKey ? String(idempotencyKey).trim() : '';
  if (normalizedKey) {
    const existingOrder = await Order.findOne({
      idempotencyKey: normalizedKey,
      user: req.user._id,
    });
    if (existingOrder) {
      return res.status(200).json({
        success: true,
        duplicatePrevented: true,
        message: 'Order already created for this checkout attempt.',
        order: existingOrder,
        ...(existingOrder.razorpayOrderId
          ? {
              razorpay: {
                keyId: env.razorpayKeyId,
                orderId: existingOrder.razorpayOrderId,
                amount: toPaise(existingOrder.pricing.totalAmount),
                currency: 'INR',
              },
            }
          : {}),
      });
    }
  }

  const shippingAddress = await resolveShippingAddress(req.user._id, shippingAddressId, inlineAddress);
  const { cart, orderItems, pricing } = await prepareOrderFromCart(req.user._id, couponCode);
  const orderNumber = generateOrderNumber();

  // ---------------- CASH ON DELIVERY FLOW ----------------
  if (paymentMethod === 'COD') {
    await reserveInventory(orderItems);

    let order;
    try {
      order = await Order.create({
        orderNumber,
        user: req.user._id,
        items: orderItems,
        shippingAddress,
        paymentMethod: 'COD',
        paymentStatus: 'Pending',
        orderStatus: 'Confirmed',
        pricing: {
          mrpTotal: pricing.mrpTotal,
          subtotal: pricing.subtotal,
          catalogDiscount: pricing.catalogDiscount,
          couponCode: pricing.couponCode,
          couponDiscount: pricing.couponDiscount,
          deliveryCharge: pricing.deliveryCharge,
          gstIncluded: pricing.gstIncluded,
          totalAmount: pricing.totalAmount,
        },
        inventoryDeducted: true,
        ...(normalizedKey ? { idempotencyKey: normalizedKey } : {}),
        statusHistory: [
          { status: 'Pending', note: 'Order placed with Cash on Delivery' },
          { status: 'Confirmed', note: 'Inventory reserved and order confirmed' },
        ],
      });

      await Payment.create({
        order: order._id,
        user: req.user._id,
        method: 'COD',
        provider: 'cod',
        amount: pricing.totalAmount,
        currency: 'INR',
        status: 'created',
      });

      cart.items = [];
      cart.couponCode = '';
      await cart.save();
    } catch (error) {
      await restoreInventory(orderItems);
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order,
    });
  }

  // ---------------- DIRECT UPI QR / UTR FLOW ----------------
  if (paymentMethod === 'UPI_QR') {
    if (!isUpiConfigured()) {
      throw new ApiError(
        503,
        'UPI QR payment is not configured yet. Add UPI_ID (or UPI_QR_IMAGE_URL) in backend environment variables.'
      );
    }

    const cleanUtr = String(upiTransactionId || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{8,30}$/.test(cleanUtr)) {
      throw new ApiError(
        400,
        'Please enter a valid UPI UTR / Transaction Reference ID (8–30 letters or digits).'
      );
    }

    await reserveInventory(orderItems);

    let order;
    try {
      order = await Order.create({
        orderNumber,
        user: req.user._id,
        items: orderItems,
        shippingAddress,
        paymentMethod: 'UPI_QR',
        paymentStatus: 'Awaiting Verification',
        orderStatus: 'Pending',
        upiTransactionId: cleanUtr,
        pricing: {
          mrpTotal: pricing.mrpTotal,
          subtotal: pricing.subtotal,
          catalogDiscount: pricing.catalogDiscount,
          couponCode: pricing.couponCode,
          couponDiscount: pricing.couponDiscount,
          deliveryCharge: pricing.deliveryCharge,
          gstIncluded: pricing.gstIncluded,
          totalAmount: pricing.totalAmount,
        },
        inventoryDeducted: true,
        ...(normalizedKey ? { idempotencyKey: normalizedKey } : {}),
        statusHistory: [
          {
            status: 'Pending',
            note: `UPI payment submitted (UTR: ${cleanUtr}) — awaiting admin verification`,
          },
        ],
      });

      await Payment.create({
        order: order._id,
        user: req.user._id,
        method: 'UPI_QR',
        provider: 'upi_qr',
        upiTransactionId: cleanUtr,
        amount: pricing.totalAmount,
        currency: 'INR',
        status: 'created',
      });

      cart.items = [];
      cart.couponCode = '';
      await cart.save();
    } catch (error) {
      await restoreInventory(orderItems);
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: 'UPI payment submitted! Your order will be confirmed after verification.',
      order,
    });
  }

  // ---------------- RAZORPAY TEST MODE FLOW ----------------
  const razorpay = getRazorpayClient();
  if (!razorpay) {
    throw new ApiError(
      503,
      'Razorpay Test Mode keys are not configured yet on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env, or select Cash on Delivery.'
    );
  }

  const amountPaise = toPaise(pricing.totalAmount);
  const razorpayOrder = await razorpay.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt: orderNumber,
    notes: {
      customerId: String(req.user._id),
      customerEmail: req.user.email,
    },
  });

  const order = await Order.create({
    orderNumber,
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod: 'RAZORPAY',
    paymentStatus: 'Pending',
    orderStatus: 'Pending',
    pricing: {
      mrpTotal: pricing.mrpTotal,
      subtotal: pricing.subtotal,
      catalogDiscount: pricing.catalogDiscount,
      couponCode: pricing.couponCode,
      couponDiscount: pricing.couponDiscount,
      deliveryCharge: pricing.deliveryCharge,
      gstIncluded: pricing.gstIncluded,
      totalAmount: pricing.totalAmount,
    },
    inventoryDeducted: false,
    razorpayOrderId: razorpayOrder.id,
    ...(normalizedKey ? { idempotencyKey: normalizedKey } : {}),
    statusHistory: [{ status: 'Pending', note: 'Awaiting Razorpay payment confirmation' }],
  });

  await Payment.create({
    order: order._id,
    user: req.user._id,
    method: 'RAZORPAY',
    provider: 'razorpay',
    razorpayOrderId: razorpayOrder.id,
    amount: pricing.totalAmount,
    currency: 'INR',
    status: 'created',
  });

  return res.status(201).json({
    success: true,
    message: 'Razorpay order initialized.',
    order,
    razorpay: {
      keyId: env.razorpayKeyId,
      orderId: razorpayOrder.id,
      amount: amountPaise,
      currency: 'INR',
    },
  });
});

/**
 * POST /api/orders/verify-payment
 * Strictly verifies Razorpay HMAC-SHA256 signature on the server,
 * reserves inventory atomically, marks payment captured, confirms order, and clears cart.
 */
export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    throw new ApiError(400, 'Incomplete Razorpay payment verification details.');
  }
  if (!isRazorpayConfigured()) {
    throw new ApiError(503, 'Razorpay credentials are not configured on the server.');
  }

  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (order.razorpayOrderId !== razorpayOrderId) {
    throw new ApiError(400, 'Razorpay order ID does not match this order.');
  }

  // Idempotency guard: if already verified & paid, return success without re-deducting stock
  if (order.paymentStatus === 'Paid' && order.inventoryDeducted) {
    return res.json({
      success: true,
      message: 'Payment was already verified.',
      order,
    });
  }

  const isValid = verifyRazorpaySignature({
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    keySecret: env.razorpayKeySecret,
  });

  const payment = await Payment.findOne({ order: order._id, razorpayOrderId });

  if (!isValid) {
    order.paymentStatus = 'Failed';
    order.statusHistory.push({ status: 'Pending', note: 'Payment signature verification failed' });
    await order.save();

    if (payment) {
      payment.status = 'failed';
      payment.failureReason = 'Invalid Razorpay signature';
      await payment.save();
    }

    throw new ApiError(400, 'Payment verification failed due to an invalid signature.');
  }

  // Reserve stock atomically now that payment is verified
  if (!order.inventoryDeducted) {
    await reserveInventory(order.items);
    order.inventoryDeducted = true;
  }

  order.paymentStatus = 'Paid';
  order.orderStatus = 'Confirmed';
  order.statusHistory.push({
    status: 'Confirmed',
    note: `Razorpay payment verified (${razorpayPaymentId})`,
  });
  await order.save();

  if (payment) {
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpaySignature = razorpaySignature;
    payment.status = 'captured';
    payment.verifiedAt = new Date();
    await payment.save();
  }

  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: '' });

  res.json({
    success: true,
    message: 'Payment verified and order confirmed!',
    order,
  });
});

/**
 * POST /api/orders/:orderId/payment-failed
 * Records a failed or cancelled Razorpay checkout attempt for transparency.
 */
export const recordPaymentFailure = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const reason = String(req.body.reason || 'Payment was cancelled or declined by the user.').slice(0, 250);

  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (order.paymentStatus !== 'Paid') {
    order.paymentStatus = 'Failed';
    order.statusHistory.push({ status: order.orderStatus, note: `Payment failed: ${reason}` });
    await order.save();

    await Payment.findOneAndUpdate(
      { order: order._id },
      { status: 'failed', failureReason: reason }
    );
  }

  res.json({
    success: true,
    message: 'Payment failure recorded.',
    order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { user: req.user._id };
  if (status && status !== 'All') {
    filter.orderStatus = status;
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  if (!isValidObjectId(orderId)) {
    throw new ApiError(400, 'Invalid order ID.');
  }

  const order = await Order.findById(orderId).populate('user', 'name email phone').lean();
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const isOwner = String(order.user._id || order.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not authorized to view this order.');
  }

  const payment = await Payment.findOne({ order: order._id })
    .select('-razorpaySignature')
    .lean();

  res.json({ success: true, order, payment });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const reason = String(req.body.reason || 'Cancelled by customer').trim().slice(0, 250);

  const order = await Order.findOne({ _id: orderId, user: req.user._id });
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (!canCustomerCancelOrder(order.orderStatus)) {
    throw new ApiError(
      400,
      `Orders with status "${order.orderStatus}" can no longer be cancelled.`
    );
  }

  if (order.inventoryDeducted) {
    await restoreInventory(order.items);
    order.inventoryDeducted = false;
  }

  order.orderStatus = 'Cancelled';
  order.cancelledReason = reason;
  order.cancelledAt = new Date();
  if (order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
    await Payment.findOneAndUpdate({ order: order._id }, { status: 'refunded' });
  }
  order.statusHistory.push({ status: 'Cancelled', note: reason });
  await order.save();

  res.json({
    success: true,
    message: 'Order cancelled and stock has been restored.',
    order,
  });
});

// Re-export Product reference check cleanly for route clarity
export { Product };
