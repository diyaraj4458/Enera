import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const formatCartSummary = (cartDoc) => {
  const validItems = (cartDoc?.items || []).filter((item) => item.product && item.product._id);

  let subtotal = 0;
  let totalSavings = 0;
  let totalItems = 0;

  const items = validItems.map((item) => {
    const prod = item.product;
    const effectiveQty = Math.min(item.quantity, Math.max(prod.stock, 0));
    const lineTotal = prod.price * item.quantity;
    const origPrice = prod.originalPrice && prod.originalPrice > prod.price ? prod.originalPrice : prod.price;

    subtotal += lineTotal;
    totalSavings += (origPrice - prod.price) * item.quantity;
    totalItems += item.quantity;

    return {
      product: prod,
      quantity: item.quantity,
      lineTotal,
      inStock: prod.stock >= item.quantity,
      maxAvailable: prod.stock,
      effectiveQty,
    };
  });

  const shippingPrice = subtotal === 0 || subtotal >= 999 ? 0 : 99;
  const taxPrice = Math.round(subtotal * 0.05);
  const totalPrice = subtotal + shippingPrice + taxPrice;

  return {
    items,
    summary: {
      totalItems,
      subtotal,
      totalSavings,
      shippingPrice,
      taxPrice,
      totalPrice,
      freeShippingThreshold: 999,
    },
  };
};

const getPopulatedCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate(
    'items.product',
    'title slug price originalPrice discountPercentage thumbnail stock category brand'
  );
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getPopulatedCart(req.user._id);
  const formatted = formatCartSummary(cart);

  res.status(200).json({
    success: true,
    ...formatted,
  });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Number(quantity) || 1;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }
  if (product.stock <= 0) {
    throw new ApiError(400, 'This product is currently out of stock.');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId.toString()
  );

  if (existingItem) {
    const nextQty = existingItem.quantity + qty;
    if (nextQty > product.stock) {
      throw new ApiError(400, `Only ${product.stock} unit(s) of "${product.title}" available in stock.`);
    }
    existingItem.quantity = nextQty;
  } else {
    if (qty > product.stock) {
      throw new ApiError(400, `Only ${product.stock} unit(s) of "${product.title}" available in stock.`);
    }
    cart.items.push({ product: product._id, quantity: qty });
  }

  await cart.save();
  const populated = await getPopulatedCart(req.user._id);

  res.status(200).json({
    success: true,
    message: `"${product.title}" added to cart.`,
    ...formatCartSummary(populated),
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const qty = Number(quantity);

  if (!Number.isInteger(qty) || qty < 0) {
    throw new ApiError(400, 'Quantity must be a valid non-negative integer.');
  }

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId.toString()
  );
  if (itemIndex === -1) {
    throw new ApiError(404, 'Product is not in your cart.');
  }

  if (qty === 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    const product = await Product.findById(productId);
    if (!product) {
      cart.items.splice(itemIndex, 1);
    } else if (qty > product.stock) {
      throw new ApiError(400, `Only ${product.stock} unit(s) available in stock.`);
    } else {
      cart.items[itemIndex].quantity = qty;
    }
  }

  await cart.save();
  const populated = await getPopulatedCart(req.user._id);

  res.status(200).json({
    success: true,
    message: qty === 0 ? 'Item removed from cart.' : 'Cart updated.',
    ...formatCartSummary(populated),
  });
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    throw new ApiError(404, 'Cart not found.');
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== productId.toString()
  );
  await cart.save();

  const populated = await getPopulatedCart(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Item removed from cart.',
    ...formatCartSummary(populated),
  });
});
