import { Heart, ShoppingBag, Star, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { useToast } from '../hooks/useToast';
import { addCartItem } from '../redux/slices/cartSlice';
import { removeWishlistItem } from '../redux/slices/wishlistSlice';
import { formatCurrency } from '../utils/format';

const WishlistPage = () => {
  const dispatch = useDispatch();
  const toast = useToast();

  const { products, loading } = useSelector((state) => state.wishlist);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const handleRemove = async (productId, title) => {
    const res = await dispatch(removeWishlistItem(productId));
    if (!res.error) {
      toast.info(`Removed "${title}" from wishlist`);
    }
  };

  const handleMoveToCart = async (product) => {
    if (product.stock <= 0) {
      toast.error('This product is currently out of stock.');
      return;
    }
    const addRes = await dispatch(addCartItem({ productId: product._id, quantity: 1 }));
    if (addRes.error) {
      toast.error(addRes.payload || 'Could not move to cart');
      return;
    }
    await dispatch(removeWishlistItem(product._id));
    toast.success(`Moved "${product.title}" to your cart`);
  };

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <EmptyState
          icon={Heart}
          title="Sign in to view your wishlist"
          description="Save your favorite products on Enera and access them anytime—persisted safely in MongoDB."
          actionLabel="Sign In"
          actionTo="/login"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Saved Wishlist
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {products.length} saved item{products.length === 1 ? '' : 's'}
          </p>
        </div>
        <Link
          to="/products"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Explore More
        </Link>
      </div>

      {loading && products.length === 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any Enera product to save it here for later comparison or gifting."
          actionLabel="Discover Products"
          actionTo="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <div
              key={product._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
            >
              <Link to={`/products/${product._id}`} className="relative aspect-[4/3] bg-slate-100">
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="h-full w-full object-cover"
                />
                {product.stock <= 0 && (
                  <span className="absolute inset-x-0 bottom-0 bg-slate-900/75 py-1 text-center text-xs font-semibold text-white">
                    Out of Stock
                  </span>
                )}
              </Link>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-indigo-600">{product.category}</span>
                  <span className="flex items-center gap-1 text-slate-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {Number(product.rating || 0).toFixed(1)}
                  </span>
                </div>

                <Link
                  to={`/products/${product._id}`}
                  className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-indigo-600"
                >
                  {product.title}
                </Link>

                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-base font-bold text-slate-900">
                    {formatCurrency(product.price)}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatCurrency(product.originalPrice)}
                    </span>
                  )}
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => handleMoveToCart(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(product._id, product.title)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
