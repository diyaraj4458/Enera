import {
  ArrowRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { useToast } from '../hooks/useToast';
import { removeCartItem, updateCartQty } from '../redux/slices/cartSlice';
import { addWishlistItem } from '../redux/slices/wishlistSlice';
import { formatCurrency } from '../utils/format';

const CartPage = () => {
  const dispatch = useDispatch();
  const toast = useToast();

  const { items, summary, loading, updatingId } = useSelector((state) => state.cart);
  const { isAuthenticated } = useSelector((state) => state.auth);

  const handleQtyChange = async (productId, newQty) => {
    const res = await dispatch(updateCartQty({ productId, quantity: newQty }));
    if (res.error) {
      toast.error(res.payload || 'Could not update quantity');
    }
  };

  const handleRemove = async (productId, title) => {
    const res = await dispatch(removeCartItem(productId));
    if (!res.error) {
      toast.info(`Removed "${title}" from cart`);
    }
  };

  const handleSaveToWishlist = async (productId, title) => {
    const wishRes = await dispatch(addWishlistItem(productId));
    if (wishRes.error) {
      toast.error(wishRes.payload || 'Could not save to wishlist');
      return;
    }
    await dispatch(removeCartItem(productId));
    toast.success(`Saved "${title}" to your wishlist`);
  };

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShoppingBag}
          title="Sign in to view your cart"
          description="Your Enera cart is securely saved in MongoDB across sessions and devices once you sign in."
          actionLabel="Sign In to Continue"
          actionTo="/login"
        />
      </div>
    );
  }

  if (loading && items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-4 animate-pulse">
          <div className="h-8 w-48 rounded bg-slate-200" />
          <div className="h-32 rounded-2xl bg-slate-200" />
          <div className="h-32 rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {summary.totalItems} item{summary.totalItems === 1 ? '' : 's'} in your bag
          </p>
        </div>
        <Link
          to="/products"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Continue Shopping
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your Enera cart is empty"
          description="Looks like you haven't added anything yet. Browse our curated catalog or ask Enera AI for tailored picks!"
          actionLabel="Start Shopping"
          actionTo="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const prod = item.product;
              const isBusy = updatingId === prod._id;

              return (
                <div
                  key={prod._id}
                  className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/products/${prod._id}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
                  >
                    <img
                      src={prod.thumbnail}
                      alt={prod.title}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                      {prod.category}
                    </span>
                    <Link
                      to={`/products/${prod._id}`}
                      className="mt-0.5 block truncate text-sm font-bold text-slate-900 hover:text-indigo-600"
                    >
                      {prod.title}
                    </Link>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-800">
                        {formatCurrency(prod.price)}
                      </span>
                      {prod.originalPrice > prod.price && (
                        <span className="line-through text-slate-400">
                          {formatCurrency(prod.originalPrice)}
                        </span>
                      )}
                      <span>• {prod.stock > 0 ? `${prod.stock} left` : 'Out of stock'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQtyChange(prod._id, item.quantity - 1)}
                        className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-bold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isBusy || item.quantity >= prod.stock}
                        onClick={() => handleQtyChange(prod._id, item.quantity + 1)}
                        className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="w-24 text-right">
                      <p className="text-sm font-bold text-slate-900">
                        {formatCurrency(item.lineTotal)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleSaveToWishlist(prod._id, prod.title)}
                      className="rounded-xl p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      title="Save to Wishlist"
                      aria-label="Save to Wishlist"
                    >
                      <Heart className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRemove(prod._id, prod.title)}
                      className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      title="Remove item"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <h2 className="font-display text-lg font-bold text-slate-900">Order Summary</h2>

              <div className="space-y-3 border-b border-slate-100 pb-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({summary.totalItems} items)</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(summary.subtotal)}
                  </span>
                </div>
                {summary.totalSavings > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount Savings</span>
                    <span className="font-semibold">-{formatCurrency(summary.totalSavings)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-slate-900">
                    {summary.shippingPrice === 0 ? 'FREE' : formatCurrency(summary.shippingPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Tax (5%)</span>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(summary.taxPrice)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-slate-900">Total</span>
                <span className="font-display text-xl font-extrabold text-indigo-600">
                  {formatCurrency(summary.totalPrice)}
                </span>
              </div>

              {summary.subtotal < summary.freeShippingThreshold && (
                <p className="rounded-xl bg-indigo-50 px-3.5 py-2.5 text-xs text-indigo-700">
                  Add{' '}
                  <span className="font-bold">
                    {formatCurrency(summary.freeShippingThreshold - summary.subtotal)}
                  </span>{' '}
                  more to unlock complimentary shipping!
                </p>
              )}

              <Link
                to="/checkout"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Real-time stock validation at checkout</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
