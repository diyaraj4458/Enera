import crypto from 'crypto';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const generateOrderNumber = () => {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(100000, 999999);
  return `ENR-${year}-${suffix}`;
};

export const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || !cart.items || cart.items.length === 0) {
    throw new ApiError(400, 'Your cart is empty. Add items before placing an order.');
  }

  const validItems = cart.items.filter((item) => item.product && item.product._id);
  if (validItems.length === 0) {
    throw new ApiError(400, 'No valid products found in your cart.');
  }

  // Verify stock for every item first
  for (const item of validItems) {
    if (item.product.stock < item.quantity) {
      throw new ApiError(
        400,
        `Insufficient stock for "${item.product.title}". Available: ${item.product.stock}.`
      );
    }
  }

  // Atomically decrement stock with rollback safety
  const decremented = [];
  try {
    for (const item of validItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity, popularityScore: item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new ApiError(
          400,
          `Sorry, "${item.product.title}" just went out of stock or has insufficient quantity.`
        );
      }
      decremented.push({ productId: item.product._id, quantity: item.quantity });
    }
  } catch (err) {
    // Roll back any already decremented stock
    for (const entry of decremented) {
      await Product.findByIdAndUpdate(entry.productId, {
        $inc: { stock: entry.quantity, popularityScore: -entry.quantity },
      });
    }
    throw err;
  }

  const orderItems = validItems.map((item) => ({
    product: item.product._id,
    title: item.product.title,
    thumbnail: item.product.thumbnail,
    price: item.product.price,
    quantity: item.quantity,
  }));

  const itemsPrice = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingPrice = itemsPrice >= 999 ? 0 : 99;
  const taxPrice = Math.round(itemsPrice * 0.05);
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  const isTestCard = paymentMethod === 'TEST_CARD';
  const paymentInfo = isTestCard
    ? {
        status: 'Test Paid',
        isTestTransaction: true,
        transactionId: `TEST-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        paidAt: new Date(),
      }
    : {
        status: 'Pending',
        isTestTransaction: false,
        transactionId: '',
      };

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: orderItems,
    shippingAddress: {
      fullName: shippingAddress.fullName,
      phone: shippingAddress.phone,
      street: shippingAddress.street,
      city: shippingAddress.city,
      state: shippingAddress.state,
      postalCode: shippingAddress.postalCode,
      country: shippingAddress.country || 'India',
    },
    paymentMethod,
    paymentInfo,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    orderStatus: isTestCard ? 'Processing' : 'Pending',
  });

  // Clear persisted cart after successful order
  cart.items = [];
  await cart.save();

  res.status(201).json({
    success: true,
    message: 'Order placed successfully!',
    order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    orders,
  });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const isOwner = order.user?._id?.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to view this order.');
  }

  res.status(200).json({
    success: true,
    order,
  });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to cancel this order.');
  }

  if (!['Pending', 'Processing'].includes(order.orderStatus)) {
    throw new ApiError(
      400,
      `Cannot cancel an order that is already ${order.orderStatus}.`
    );
  }

  // Restore product stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity },
    });
  }

  order.orderStatus = 'Cancelled';
  await order.save();

  res.status(200).json({
    success: true,
    message: `Order ${order.orderNumber} has been cancelled and stock restored.`,
    order,
  });
});
