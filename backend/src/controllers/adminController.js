import { Order } from '../models/Order.js';
import { Payment } from '../models/Payment.js';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { canTransitionOrderStatus, ORDER_STATUSES } from '../services/orderService.js';
import { restoreInventory } from '../services/inventoryService.js';
import { escapeRegex } from '../utils/validators.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalProducts,
    totalCategories,
    totalUsers,
    totalOrders,
    revenueAgg,
    statusBreakdown,
    lowStockProducts,
    recentOrders,
    monthlyRevenueRaw,
  ] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$pricing.totalAmount' },
          avgOrderValue: { $avg: '$pricing.totalAmount' },
        },
      },
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Product.find({ $expr: { $lte: ['$stock', '$lowStockThreshold'] } })
      .populate('category', 'name')
      .sort({ stock: 1 })
      .limit(12)
      .lean(),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          revenue: { $sum: '$pricing.totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const revenueChart = monthlyRevenueRaw.map((entry) => ({
    label: `${monthNames[entry._id.month - 1]} ${String(entry._id.year).slice(-2)}`,
    revenue: Math.round(entry.revenue),
    orders: entry.orders,
  }));

  const statusMap = new Map(statusBreakdown.map((item) => [item._id, item.count]));
  const orderStatusChart = ORDER_STATUSES.map((status) => ({
    status,
    count: statusMap.get(status) || 0,
  }));

  res.json({
    success: true,
    stats: {
      totalRevenue: Math.round(revenueAgg[0]?.totalRevenue || 0),
      avgOrderValue: Math.round(revenueAgg[0]?.avgOrderValue || 0),
      totalOrders,
      totalProducts,
      totalCategories,
      totalUsers,
      lowStockCount: lowStockProducts.length,
    },
    revenueChart,
    orderStatusChart,
    lowStockProducts,
    recentOrders,
  });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};
  if (status && status !== 'All') filter.orderStatus = status;

  if (search && String(search).trim()) {
    const pattern = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [
      { orderNumber: pattern },
      { 'shippingAddress.fullName': pattern },
      { 'shippingAddress.city': pattern },
    ];
  }

  const orders = await Order.find(filter)
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();

  res.json({ success: true, orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { status, note } = req.body;

  if (!ORDER_STATUSES.includes(status)) {
    throw new ApiError(400, `Invalid order status: ${status}`);
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  if (!canTransitionOrderStatus(order.orderStatus, status)) {
    throw new ApiError(
      400,
      `Cannot move order from "${order.orderStatus}" to "${status}".`
    );
  }

  if (status === 'Cancelled' && order.orderStatus !== 'Cancelled') {
    if (order.inventoryDeducted) {
      await restoreInventory(order.items);
      order.inventoryDeducted = false;
    }
    order.cancelledReason = note || 'Cancelled by administrator';
    order.cancelledAt = new Date();
    if (order.paymentStatus === 'Paid') {
      order.paymentStatus = 'Refunded';
      await Payment.findOneAndUpdate({ order: order._id }, { status: 'refunded' });
    }
  }

  if (
    order.paymentMethod === 'UPI_QR' &&
    ['Confirmed', 'Shipped', 'Delivered'].includes(status) &&
    order.paymentStatus !== 'Paid'
  ) {
    order.paymentStatus = 'Paid';
    await Payment.findOneAndUpdate(
      { order: order._id },
      { status: 'captured', verifiedAt: new Date() }
    );
  }

  if (status === 'Delivered') {
    order.deliveredAt = new Date();
    if (order.paymentMethod === 'COD') {
      order.paymentStatus = 'Paid';
      await Payment.findOneAndUpdate(
        { order: order._id },
        { status: 'captured', verifiedAt: new Date() }
      );
    }
  }

  order.orderStatus = status;
  order.statusHistory.push({
    status,
    note: note || `Status updated to ${status} by administrator`,
  });

  await order.save();
  await order.populate('user', 'name email');

  res.json({
    success: true,
    message: `Order ${order.orderNumber} updated to ${status}.`,
    order,
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = {};
  if (search && String(search).trim()) {
    const pattern = new RegExp(escapeRegex(String(search).trim()), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 })
    .lean();

  const orderCounts = await Order.aggregate([
    { $group: { _id: '$user', ordersCount: { $sum: 1 }, totalSpent: { $sum: '$pricing.totalAmount' } } },
  ]);
  const statsMap = new Map(orderCounts.map((o) => [String(o._id), o]));

  const data = users.map((user) => ({
    ...user,
    ordersCount: statsMap.get(String(user._id))?.ordersCount || 0,
    totalSpent: Math.round(statsMap.get(String(user._id))?.totalSpent || 0),
  }));

  res.json({ success: true, users: data });
});

export const updateUserAccess = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { role, isActive } = req.body;

  if (String(userId) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot change your own role or deactivate your own account.');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (role !== undefined) {
    if (!['customer', 'admin'].includes(role)) {
      throw new ApiError(400, 'Role must be either "customer" or "admin".');
    }
    user.role = role;
  }
  if (isActive !== undefined) {
    user.isActive = Boolean(isActive);
  }

  await user.save();
  res.json({
    success: true,
    message: 'User account updated.',
    user: user.toSafeObject(),
  });
});

export const updateInventoryStock = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { stock, lowStockThreshold } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  if (stock !== undefined) {
    const parsedStock = Number.parseInt(stock, 10);
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      throw new ApiError(400, 'Stock must be a non-negative integer.');
    }
    product.stock = parsedStock;
  }

  if (lowStockThreshold !== undefined) {
    const parsedThreshold = Number.parseInt(lowStockThreshold, 10);
    if (Number.isNaN(parsedThreshold) || parsedThreshold < 1) {
      throw new ApiError(400, 'Low-stock threshold must be at least 1.');
    }
    product.lowStockThreshold = parsedThreshold;
  }

  await product.save();
  await product.populate('category', 'name slug');

  res.json({
    success: true,
    message: `Updated inventory for "${product.name}".`,
    product,
  });
});
