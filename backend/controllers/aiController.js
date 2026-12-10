import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Wishlist from '../models/Wishlist.js';
import { generateShoppingAdvice } from '../services/aiService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const chatWithAssistant = asyncHandler(async (req, res) => {
  const { message, history = [] } = req.body;

  let userContext = '';
  if (req.user) {
    const [cart, wishlist] = await Promise.all([
      Cart.findOne({ user: req.user._id }).populate('items.product', 'title category price'),
      Wishlist.findOne({ user: req.user._id }).populate('products', 'title category price'),
    ]);

    const cartTitles = (cart?.items || [])
      .filter((i) => i.product)
      .map((i) => `${i.product.title} (₹${i.product.price})`)
      .join(', ');
    const wishlistTitles = (wishlist?.products || [])
      .filter(Boolean)
      .map((p) => `${p.title} (₹${p.price})`)
      .join(', ');

    if (cartTitles || wishlistTitles) {
      userContext = [
        cartTitles ? `User's current cart: ${cartTitles}` : '',
        wishlistTitles ? `User's wishlist: ${wishlistTitles}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    }
  }

  const result = await generateShoppingAdvice({ message, history, userContext });

  res.status(200).json({
    success: true,
    reply: result.reply,
    suggestedProducts: result.suggestedProducts,
    provider: result.provider,
  });
});

export const getRecommendations = asyncHandler(async (req, res) => {
  const limit = Math.min(12, Math.max(1, parseInt(req.query.limit, 10) || 4));

  if (!req.user) {
    const products = await Product.find({ stock: { $gt: 0 } })
      .sort({ rating: -1, popularityScore: -1 })
      .limit(limit);

    return res.status(200).json({
      success: true,
      personalized: false,
      reason: 'Top-rated picks on Enera',
      products,
    });
  }

  const [cart, wishlist] = await Promise.all([
    Cart.findOne({ user: req.user._id }).populate('items.product', 'category tags _id'),
    Wishlist.findOne({ user: req.user._id }).populate('products', 'category tags _id'),
  ]);

  const excludeIds = new Set();
  const preferredCategories = new Set();
  const preferredTags = new Set();

  for (const item of cart?.items || []) {
    if (item.product) {
      excludeIds.add(item.product._id);
      preferredCategories.add(item.product.category);
      (item.product.tags || []).forEach((t) => preferredTags.add(t));
    }
  }

  for (const prod of wishlist?.products || []) {
    if (prod) {
      excludeIds.add(prod._id);
      preferredCategories.add(prod.category);
      (prod.tags || []).forEach((t) => preferredTags.add(t));
    }
  }

  if (preferredCategories.size === 0 && preferredTags.size === 0) {
    const products = await Product.find({ stock: { $gt: 0 } })
      .sort({ isFeatured: -1, rating: -1 })
      .limit(limit);

    return res.status(200).json({
      success: true,
      personalized: false,
      reason: 'Curated favorites to get you started',
      products,
    });
  }

  const matched = await Product.find({
    _id: { $nin: Array.from(excludeIds) },
    stock: { $gt: 0 },
    $or: [
      { category: { $in: Array.from(preferredCategories) } },
      { tags: { $in: Array.from(preferredTags) } },
    ],
  })
    .sort({ rating: -1, popularityScore: -1 })
    .limit(limit);

  let results = matched;
  if (results.length < limit) {
    const existingIds = new Set([...Array.from(excludeIds), ...results.map((r) => r._id)]);
    const filler = await Product.find({
      _id: { $nin: Array.from(existingIds) },
      stock: { $gt: 0 },
    })
      .sort({ rating: -1, popularityScore: -1 })
      .limit(limit - results.length);
    results = [...results, ...filler];
  }

  res.status(200).json({
    success: true,
    personalized: true,
    reason: `Picked for you based on your interest in ${Array.from(preferredCategories).slice(0, 2).join(' & ')}`,
    products: results,
  });
});
