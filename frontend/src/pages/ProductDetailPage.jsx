import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { useToast } from '../hooks/useToast';
import { addCartItem } from '../redux/slices/cartSlice';
import { addWishlistItem, removeWishlistItem } from '../redux/slices/wishlistSlice';
import api, { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import { recordRecentlyViewed } from '../utils/recentlyViewed';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  const { isAuthenticated } = useSelector((state) => state.auth);
  const { updatingId } = useSelector((state) => state.cart);
  const wishlistProducts = useSelector((state) => state.wishlist.products);

  const isWishlisted = wishlistProducts.some((p) => p._id === product?._id);

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/products/${id}`);
        if (!active) return;
        setProduct(data.product);
        recordRecentlyViewed(data.product);
        setReviews(data.reviews || []);
        setRelated(data.relatedProducts || []);
        const imgs = data.product?.images?.length
          ? data.product.images
          : [data.product?.thumbnail];
        setSelectedImage(imgs[0] || '');
        setQuantity(1);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Product not found'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your cart.');
      navigate('/login');
      return;
    }
    const res = await dispatch(addCartItem({ productId: product._id, quantity }));
    if (res.error) {
      toast.error(res.payload || 'Failed to add to cart');
    } else {
      toast.success(`Added ${quantity} × "${product.title}" to cart`);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to proceed to checkout.');
      navigate('/login');
      return;
    }
    const res = await dispatch(addCartItem({ productId: product._id, quantity }));
    if (res.error) {
      toast.error(res.payload || 'Could not add item to cart');
    } else {
      navigate('/checkout');
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.info('Please sign in to save items to your wishlist.');
      navigate('/login');
      return;
    }
    if (isWishlisted) {
      await dispatch(removeWishlistItem(product._id));
      toast.info('Removed from wishlist');
    } else {
      await dispatch(addWishlistItem(product._id));
      toast.success('Saved to wishlist');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await api.post(`/products/${product._id}/reviews`, reviewForm);
      setReviews(data.reviews || []);
      setProduct((prev) => ({
        ...prev,
        rating: data.rating,
        numReviews: data.numReviews,
      }));
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success('Thank you! Your review has been published.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit review'));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 animate-pulse">
          <div className="aspect-square rounded-3xl bg-slate-200" />
          <div className="space-y-4">
            <div className="h-5 w-32 rounded bg-slate-200" />
            <div className="h-9 w-3/4 rounded bg-slate-200" />
            <div className="h-24 w-full rounded bg-slate-200" />
            <div className="h-12 w-48 rounded bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-900">Product not found</h2>
        <Link
          to="/products"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Catalog
        </Link>
      </div>
    );
  }

  const galleryImages = product.images?.length ? product.images : [product.thumbnail];
  const specEntries = product.specifications ? Object.entries(product.specifications) : [];
  const outOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      {/* Main Product Section */}
      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200 bg-white">
            <img
              src={selectedImage || product.thumbnail}
              alt={product.title}
              className="h-full w-full object-cover"
            />
          </div>
          {galleryImages.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                    selectedImage === img
                      ? 'border-indigo-600 ring-2 ring-indigo-600/20'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`${product.title} ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                {product.category}
              </span>
              <span className="text-xs font-medium text-slate-500">by {product.brand}</span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              {product.title}
            </h1>

            <div className="mt-3 flex items-center gap-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`h-4 w-4 ${
                      idx < Math.round(product.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
                <span className="ml-1.5 text-sm font-semibold text-slate-800">
                  {Number(product.rating || 0).toFixed(1)}
                </span>
              </div>
              <span className="text-sm text-slate-400">•</span>
              <span className="text-sm text-slate-500">{product.numReviews} reviews</span>
              <span className="text-sm text-slate-400">•</span>
              <span
                className={`text-xs font-semibold ${
                  outOfStock ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {outOfStock ? 'Out of Stock' : `${product.stock} in stock`}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-slate-900">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-base text-slate-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
              {product.discountPercentage > 0 && (
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                  Save {Math.round(product.discountPercentage)}%
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">Inclusive of estimated store taxes</p>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">{product.description}</p>

          {/* Quantity + CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                disabled={quantity <= 1 || outOfStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                disabled={quantity >= product.stock || outOfStock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock || updatingId === product._id}
              onClick={handleAddToCart}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              {outOfStock
                ? 'Out of Stock'
                : updatingId === product._id
                ? 'Adding...'
                : 'Add to Cart'}
            </button>

            <button
              type="button"
              disabled={outOfStock || updatingId === product._id}
              onClick={handleBuyNow}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-slate-900 shadow-sm hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
            >
              <Zap className="h-4 w-4" />
              Buy Now
            </button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-semibold transition-colors ${
                isWishlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-rose-200 hover:text-rose-600'
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
              <span className="hidden sm:inline">{isWishlisted ? 'Saved' : 'Wishlist'}</span>
            </button>
          </div>

          {/* Specifications */}
          {specEntries.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Specifications
              </h3>
              <dl className="mt-3 divide-y divide-slate-100">
                {specEntries.map(([key, val]) => (
                  <div key={key} className="flex justify-between gap-4 py-2 text-xs">
                    <dt className="font-medium text-slate-500">{key}</dt>
                    <dd className="font-semibold text-slate-900 text-right">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
              <Truck className="h-4 w-4 text-indigo-600 shrink-0" />
              <span>Free delivery above ₹999</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Verified Enera Quality</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 border-t border-slate-200 pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-xl font-bold text-slate-900">Customer Reviews</h2>
            <p className="mt-1 text-sm text-slate-500">
              Share your experience with {product.title}
            </p>

            {isAuthenticated ? (
              <form
                onSubmit={handleSubmitReview}
                className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Your Rating</label>
                  <div className="mt-1.5 flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewForm((p) => ({ ...p, rating: star }))}
                        className="p-1"
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= reviewForm.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-200'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Review Headline
                  </label>
                  <input
                    type="text"
                    value={reviewForm.title}
                    onChange={(e) => setReviewForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="Summarize your thoughts"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600">Comment</label>
                  <textarea
                    rows={3}
                    required
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm((p) => ({ ...p, comment: e.target.value }))}
                    placeholder="What did you like or dislike?"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:bg-slate-400 transition-colors"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-600">Sign in to write a verified review.</p>
                <Link
                  to="/login"
                  className="mt-3 inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No reviews yet. Be the first to review this product!
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{rev.userName}</span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{formatDate(rev.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                        }`}
                      />
                    ))}
                    {rev.title && (
                      <span className="ml-2 text-sm font-semibold text-slate-900">{rev.title}</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="font-display text-xl font-bold text-slate-900">Related Products</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailPage;
