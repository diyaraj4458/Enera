const STORAGE_KEY = 'enera_recently_viewed';
const MAX_ITEMS = 8;

export const recordRecentlyViewed = (product) => {
  if (!product || !product._id) return;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter((p) => p._id !== product._id);
    const slimProduct = {
      _id: product._id,
      title: product.title,
      price: product.price,
      originalPrice: product.originalPrice,
      discountPercentage: product.discountPercentage,
      category: product.category,
      brand: product.brand,
      thumbnail: product.thumbnail,
      rating: product.rating,
      numReviews: product.numReviews,
      stock: product.stock,
    };
    const next = [slimProduct, ...filtered].slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
};

export const getRecentlyViewed = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};
