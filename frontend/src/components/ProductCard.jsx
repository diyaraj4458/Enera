import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { addCartItem } from '../redux/slices/cartSlice';
import { addWishlistItem, removeWishlistItem } from '../redux/slices/wishlistSlice';
import { formatCurrency } from '../utils/format';

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const { isAuthenticated } = useSelector((state) => state.auth);
  const { updatingId } = useSelector((state) => state.cart);
  const wishlistProducts = useSelector((state) => state.wishlist.products);

  const isWishlisted = wishlistProducts.some((p) => p._id === product._id);
  const isAdding = updatingId === product._id;
  const outOfStock = product.stock <= 0;

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.info('Please sign in to save items to your wishlist.');
      navigate('/login');
      return;
    }

    if (isWishlisted) {
      const res = await dispatch(removeWishlistItem(product._id));
      if (!res.error) toast.info('Removed from wishlist');
    } else {
      const res = await dispatch(addWishlistItem(product._id));
      if (!res.error) toast.success('Saved to wishlist');
    }
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (outOfStock) return;

    if (!isAuthenticated) {
      toast.info('Please sign in to add items to your cart.');
      navigate('/login');
      return;
    }

    const res = await dispatch(addCartItem({ productId: product._id, quantity: 1 }));
    if (res.error) {
      toast.error(res.payload || 'Could not add item');
    } else {
      toast.success(`Added "${product.title}" to cart`);
    }
  };

  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-900/5"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />

        {product.discountPercentage > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}

        {outOfStock && (
          <span className="absolute inset-x-0 bottom-0 bg-slate-900/75 py-1.5 text-center text-xs font-semibold uppercase tracking-wider text-white">
            Out of Stock
          </span>
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all ${
            isWishlisted
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-white/60 bg-white/85 text-slate-600 hover:bg-white hover:text-rose-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-indigo-600">
            {product.category}
          </span>
          <div className="flex items-center gap-1 text-xs font-medium text-slate-600">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{Number(product.rating || 0).toFixed(1)}</span>
            {product.numReviews > 0 && (
              <span className="text-slate-400">({product.numReviews})</span>
            )}
          </div>
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
          {product.title}
        </h3>

        <p className="mt-1 text-xs text-slate-500">{product.brand}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <div>
            <div className="text-base font-bold text-slate-900">
              {formatCurrency(product.price)}
            </div>
            {product.originalPrice > product.price && (
              <div className="text-xs text-slate-400 line-through">
                {formatCurrency(product.originalPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock || isAdding}
            onClick={handleAddToCart}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{outOfStock ? 'Sold Out' : isAdding ? 'Adding...' : 'Add'}</span>
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
