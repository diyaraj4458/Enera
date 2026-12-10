import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    sort = 'popular',
    page = 1,
    limit = 12,
    featured,
    trending,
  } = req.query;

  const filter = {};

  if (search && String(search).trim()) {
    const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { tags: regex },
    ];
  }

  if (category && category !== 'all') {
    filter.category = category;
  }

  if (featured === 'true') filter.isFeatured = true;
  if (trending === 'true') filter.isTrending = true;

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
    if (Object.keys(filter.price).length === 0) delete filter.price;
  }

  const sortMap = {
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    rating: { rating: -1, numReviews: -1 },
    popular: { popularityScore: -1, rating: -1 },
    newest: { createdAt: -1 },
  };
  const sortOption = sortMap[sort] || sortMap.popular;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    products,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  });
});

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.aggregate([
    {
      $group: {
        _id: '$category',
        count: { $sum: 1 },
        sampleImage: { $first: '$thumbnail' },
        minPrice: { $min: '$price' },
      },
    },
    { $sort: { count: -1, _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    categories: categories.map((c) => ({
      name: c._id,
      count: c.count,
      image: c.sampleImage,
      minPrice: c.minPrice,
    })),
  });
});

export const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };

  const product = await Product.findOne(query);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const [reviews, relatedProducts] = await Promise.all([
    Review.find({ product: product._id }).sort({ createdAt: -1 }),
    Product.find({
      category: product.category,
      _id: { $ne: product._id },
    })
      .sort({ rating: -1 })
      .limit(4),
  ]);

  res.status(200).json({
    success: true,
    product,
    reviews,
    relatedProducts,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    price,
    originalPrice,
    discountPercentage = 0,
    category,
    brand,
    thumbnail,
    images,
    stock,
    isFeatured = false,
    isTrending = false,
    tags = [],
    specifications = {},
  } = req.body;

  const product = await Product.create({
    title,
    description,
    price: Number(price),
    originalPrice: originalPrice ? Number(originalPrice) : undefined,
    discountPercentage: Number(discountPercentage) || 0,
    category,
    brand: brand || 'Enera Select',
    thumbnail,
    images: Array.isArray(images) && images.length > 0 ? images : [thumbnail],
    stock: Number(stock),
    isFeatured: Boolean(isFeatured),
    isTrending: Boolean(isTrending),
    tags: Array.isArray(tags) ? tags : [],
    specifications,
  });

  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    product,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const allowedFields = [
    'title',
    'description',
    'price',
    'originalPrice',
    'discountPercentage',
    'category',
    'brand',
    'thumbnail',
    'images',
    'stock',
    'isFeatured',
    'isTrending',
    'tags',
    'specifications',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  }

  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    product,
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  await Review.deleteMany({ product: product._id });
  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Product deleted successfully.',
  });
});

export const addOrUpdateReview = asyncHandler(async (req, res) => {
  const { rating, title = '', comment } = req.body;
  const product = await Product.findById(req.params.id);

  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  await Review.findOneAndUpdate(
    { product: product._id, user: req.user._id },
    {
      product: product._id,
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      title,
      comment,
    },
    { upsert: true, new: true, runValidators: true }
  );

  const stats = await Review.aggregate([
    { $match: { product: product._id } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    product.rating = Number(stats[0].avgRating.toFixed(1));
    product.numReviews = stats[0].count;
    await product.save();
  }

  const reviews = await Review.find({ product: product._id }).sort({ createdAt: -1 });

  res.status(201).json({
    success: true,
    message: 'Your review has been saved.',
    reviews,
    rating: product.rating,
    numReviews: product.numReviews,
  });
});
