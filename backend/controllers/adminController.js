import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import User from '../models/User.js';
import Wishlist from '../models/Wishlist.js';
import { syncCatalogFromExternalApi } from '../services/seedService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    totalUsers,
    totalAdmins,
    totalOrders,
    totalReviews,
    activeCartsCount,
    activeWishlistsCount,
    revenueAgg,
    statusBreakdown,
    recentOrders,
    lowStockProducts,
    categoryBreakdown,
    topSellingProducts,
  ] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'admin' }),
    Order.countDocuments(),
    Review.countDocuments(),
    Cart.countDocuments({ 'items.0': { $exists: true } }),
    Wishlist.countDocuments({ 'products.0': { $exists: true } }),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' }, avgOrder: { $avg: '$totalPrice' } } },
    ]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(8),
    Product.find({ stock: { $lte: 10 } })
      .select('title category price stock thumbnail')
      .sort({ stock: 1 })
      .limit(8),
    Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, totalStock: { $sum: '$stock' } } },
      { $sort: { count: -1 } },
    ]),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          title: { $first: '$items.title' },
          thumbnail: { $first: '$items.thumbnail' },
          unitsSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { unitsSold: -1 } },
      { $limit: 5 },
    ]),
  ]);

  const totalRevenue = revenueAgg[0]?.totalRevenue || 0;
  const averageOrderValue = Math.round(revenueAgg[0]?.avgOrder || 0);

  const ordersByStatus = {
    Pending: 0,
    Processing: 0,
    Shipped: 0,
    Delivered: 0,
    Cancelled: 0,
  };
  for (const row of statusBreakdown) {
    ordersByStatus[row._id] = row.count;
  }

  res.status(200).json({
    success: true,
    stats: {
      totalRevenue,
      averageOrderValue,
      totalOrders,
      totalProducts,
      totalUsers,
      totalAdmins,
      totalReviews,
      activeCartsCount,
      activeWishlistsCount,
      lowStockCount: lowStockProducts.length,
      ordersByStatus,
    },
    recentOrders,
    lowStockProducts,
    topSellingProducts,
    categoryBreakdown: categoryBreakdown.map((c) => ({
      category: c._id,
      count: c.count,
      totalStock: c.totalStock,
    })),
  });
});

export const getAllUsersWithDetails = asyncHandler(async (req, res) => {
  const [users, orders, carts, wishlists] = await Promise.all([
    User.find().select('-password').sort({ createdAt: -1 }).lean(),
    Order.find().sort({ createdAt: -1 }).lean(),
    Cart.find()
      .populate('items.product', 'title price thumbnail stock category')
      .lean(),
    Wishlist.find()
      .populate('products', 'title price thumbnail stock category')
      .lean(),
  ]);

  const ordersByUser = new Map();
  for (const ord of orders) {
    const uid = ord.user?.toString();
    if (!uid) continue;
    if (!ordersByUser.has(uid)) ordersByUser.set(uid, []);
    ordersByUser.get(uid).push(ord);
  }

  const cartByUser = new Map();
  for (const c of carts) {
    const uid = c.user?.toString();
    if (uid) cartByUser.set(uid, c.items || []);
  }

  const wishlistByUser = new Map();
  for (const w of wishlists) {
    const uid = w.user?.toString();
    if (uid) wishlistByUser.set(uid, (w.products || []).filter(Boolean));
  }

  const enrichedUsers = users.map((u) => {
    const uid = u._id.toString();
    const userOrders = ordersByUser.get(uid) || [];
    const validOrders = userOrders.filter((o) => o.orderStatus !== 'Cancelled');
    const totalSpent = validOrders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);

    const purchasedMap = new Map();
    for (const o of validOrders) {
      for (const item of o.items || []) {
        const key = item.product?.toString() || item.title;
        if (!purchasedMap.has(key)) {
          purchasedMap.set(key, {
            productId: item.product,
            title: item.title,
            thumbnail: item.thumbnail,
            price: item.price,
            totalQty: 0,
            totalSpent: 0,
          });
        }
        const entry = purchasedMap.get(key);
        entry.totalQty += item.quantity;
        entry.totalSpent += item.price * item.quantity;
      }
    }

    const rawCart = (cartByUser.get(uid) || []).filter((i) => i.product);
    const cartItems = rawCart.map((i) => ({
      productId: i.product._id,
      title: i.product.title,
      price: i.product.price,
      thumbnail: i.product.thumbnail,
      quantity: i.quantity,
    }));
    const cartSubtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const wishlistItems = wishlistByUser.get(uid) || [];

    return {
      ...u,
      totalOrders: userOrders.length,
      totalSpent,
      lastOrderAt: userOrders[0]?.createdAt || null,
      orders: userOrders,
      purchasedItems: Array.from(purchasedMap.values()),
      cartItems,
      cartSubtotal,
      wishlistItems,
    };
  });

  res.status(200).json({
    success: true,
    users: enrichedUsers,
  });
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    throw new ApiError(400, 'Role must be either "user" or "admin".');
  }

  if (req.params.id === req.user._id.toString() && role !== 'admin') {
    throw new ApiError(400, 'You cannot remove your own admin role.');
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  user.role = role;
  await user.save();

  res.status(200).json({
    success: true,
    message: `Updated ${user.email} role to ${role}.`,
    user: user.toSafeObject(),
  });
});

export const syncExternalCatalog = asyncHandler(async (req, res) => {
  const result = await syncCatalogFromExternalApi();

  res.status(200).json({
    success: true,
    message: `External API sync complete: added ${result.insertedCount} new product(s), ${result.skippedCount} already in catalog.`,
    ...result,
  });
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status && status !== 'all') {
    filter.orderStatus = status;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    orders,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus } = req.body;
  const allowedStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  if (!allowedStatuses.includes(orderStatus)) {
    throw new ApiError(400, `Invalid status. Allowed: ${allowedStatuses.join(', ')}`);
  }

  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  order.orderStatus = orderStatus;
  if (orderStatus === 'Delivered' && !order.deliveredAt) {
    order.deliveredAt = new Date();
    if (order.paymentMethod === 'COD') {
      order.paymentInfo.status = 'Test Paid';
      order.paymentInfo.paidAt = new Date();
    }
  }

  await order.save();

  res.status(200).json({
    success: true,
    message: `Order ${order.orderNumber} updated to ${orderStatus}.`,
    order,
  });
});
