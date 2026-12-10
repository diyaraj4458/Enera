import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const getPopulatedWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId }).populate(
    'products',
    'title slug price originalPrice discountPercentage thumbnail stock category brand rating numReviews'
  );
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }
  return wishlist;
};

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getPopulatedWishlist(req.user._id);
  const products = (wishlist.products || []).filter(Boolean);

  res.status(200).json({
    success: true,
    products,
  });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!productId) {
    throw new ApiError(400, 'Product ID is required.');
  }

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  const alreadyExists = wishlist.products.some(
    (id) => id.toString() === product._id.toString()
  );

  if (!alreadyExists) {
    wishlist.products.push(product._id);
    await wishlist.save();
  }

  const populated = await getPopulatedWishlist(req.user._id);

  res.status(200).json({
    success: true,
    message: alreadyExists
      ? `"${product.title}" is already in your wishlist.`
      : `"${product.title}" saved to wishlist.`,
    products: populated.products.filter(Boolean),
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    return res.status(200).json({
      success: true,
      message: 'Removed from wishlist.',
      products: [],
    });
  }

  wishlist.products = wishlist.products.filter(
    (id) => id.toString() !== productId.toString()
  );
  await wishlist.save();

  const populated = await getPopulatedWishlist(req.user._id);

  res.status(200).json({
    success: true,
    message: 'Product removed from wishlist.',
    products: populated.products.filter(Boolean),
  });
});
