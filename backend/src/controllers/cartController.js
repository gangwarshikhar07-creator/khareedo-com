import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { calculateOrderPricing, COUPONS } from '../services/pricingService.js';
import { isValidObjectId } from '../utils/validators.js';

async function buildCartResponse(userId) {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name slug brand images mrp price discountPercent stock isActive category',
    populate: { path: 'category', select: 'name slug' },
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  // Filter out deleted/inactive products safely
  const validItems = cart.items.filter((item) => item.product && item.product.isActive);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((i) => ({ product: i.product._id, quantity: i.quantity }));
    await cart.save();
  }

  const items = validItems.map((item) => ({
    product: item.product,
    quantity: item.quantity,
    lineTotal: Math.round(item.product.price * item.quantity * 100) / 100,
    inStock: item.product.stock >= item.quantity,
  }));

  const pricing = calculateOrderPricing(
    items.map((item) => ({
      mrp: item.product.mrp,
      price: item.product.price,
      quantity: item.quantity,
    })),
    cart.couponCode
  );

  // Clear invalid coupon automatically if cart dropped below min subtotal
  if (cart.couponCode && !pricing.couponCode) {
    cart.couponCode = '';
    await cart.save();
  }

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items,
    itemCount,
    pricing,
    availableCoupons: Object.values(COUPONS),
  };
}

export const getCart = asyncHandler(async (req, res) => {
  const data = await buildCartResponse(req.user._id);
  res.json({ success: true, ...data });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Number.parseInt(quantity, 10);

  if (!isValidObjectId(productId)) {
    throw new ApiError(400, 'Invalid product ID.');
  }
  if (Number.isNaN(qty) || qty < 1 || qty > 20) {
    throw new ApiError(400, 'Quantity must be between 1 and 20.');
  }

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new ApiError(404, 'Product not found or unavailable.');
  }
  if (product.stock < 1) {
    throw new ApiError(400, `"${product.name}" is currently out of stock.`);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  const existingItem = cart.items.find((i) => String(i.product) === String(productId));
  const nextQty = existingItem ? existingItem.quantity + qty : qty;

  if (nextQty > product.stock) {
    throw new ApiError(
      400,
      `Only ${product.stock} unit(s) of "${product.name}" are available in stock.`
    );
  }
  if (nextQty > 20) {
    throw new ApiError(400, 'Maximum 20 units per product are allowed per order.');
  }

  if (existingItem) {
    existingItem.quantity = nextQty;
  } else {
    cart.items.push({ product: productId, quantity: nextQty });
  }

  await cart.save();
  const data = await buildCartResponse(req.user._id);

  res.status(200).json({
    success: true,
    message: `Added "${product.name}" to your cart.`,
    ...data,
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const qty = Number.parseInt(req.body.quantity, 10);

  if (!isValidObjectId(productId)) {
    throw new ApiError(400, 'Invalid product ID.');
  }
  if (Number.isNaN(qty) || qty < 0) {
    throw new ApiError(400, 'Quantity must be a valid non-negative number.');
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  const itemIndex = cart.items.findIndex((i) => String(i.product) === String(productId));
  if (itemIndex === -1) {
    throw new ApiError(404, 'Item not found in cart.');
  }

  if (qty === 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    const product = await Product.findOne({ _id: productId, isActive: true });
    if (!product) {
      throw new ApiError(404, 'Product is no longer available.');
    }
    if (qty > product.stock) {
      throw new ApiError(400, `Only ${product.stock} unit(s) available in stock.`);
    }
    if (qty > 20) {
      throw new ApiError(400, 'Maximum 20 units per product are allowed.');
    }
    cart.items[itemIndex].quantity = qty;
  }

  await cart.save();
  const data = await buildCartResponse(req.user._id);

  res.json({ success: true, ...data });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((i) => String(i.product) !== String(productId));
    await cart.save();
  }

  const data = await buildCartResponse(req.user._id);
  res.json({
    success: true,
    message: 'Item removed from cart.',
    ...data,
  });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], couponCode: '' },
    { upsert: true }
  );

  const data = await buildCartResponse(req.user._id);
  res.json({
    success: true,
    message: 'Cart cleared.',
    ...data,
  });
});

export const applyCoupon = asyncHandler(async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product', 'mrp price isActive');

  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Add items to your cart before applying a coupon.');
  }

  if (!code) {
    cart.couponCode = '';
    await cart.save();
    const data = await buildCartResponse(req.user._id);
    return res.json({ success: true, message: 'Coupon removed.', ...data });
  }

  const activeItems = cart.items.filter((i) => i.product && i.product.isActive);
  const pricing = calculateOrderPricing(
    activeItems.map((i) => ({
      mrp: i.product.mrp,
      price: i.product.price,
      quantity: i.quantity,
    })),
    code
  );

  if (!pricing.couponCode) {
    throw new ApiError(400, pricing.couponMessage || 'Unable to apply coupon.');
  }

  cart.couponCode = pricing.couponCode;
  await cart.save();

  const data = await buildCartResponse(req.user._id);
  res.json({
    success: true,
    message: pricing.couponMessage,
    ...data,
  });
});

export const mergeGuestCart = asyncHandler(async (req, res) => {
  const guestItems = Array.isArray(req.body.items) ? req.body.items : [];
  if (guestItems.length === 0) {
    const data = await buildCartResponse(req.user._id);
    return res.json({ success: true, ...data });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  for (const guestItem of guestItems) {
    if (!isValidObjectId(guestItem.productId)) continue;
    const qty = Math.min(Math.max(Number.parseInt(guestItem.quantity, 10) || 1, 1), 20);
    const product = await Product.findOne({ _id: guestItem.productId, isActive: true });
    if (!product || product.stock < 1) continue;

    const existing = cart.items.find((i) => String(i.product) === String(guestItem.productId));
    if (existing) {
      existing.quantity = Math.min(existing.quantity + qty, product.stock, 20);
    } else {
      cart.items.push({ product: product._id, quantity: Math.min(qty, product.stock) });
    }
  }

  await cart.save();
  const data = await buildCartResponse(req.user._id);
  res.json({
    success: true,
    message: 'Your cart items have been synced.',
    ...data,
  });
});
