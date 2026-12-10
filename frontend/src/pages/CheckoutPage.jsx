import { useEffect, useState } from 'react';
import { Banknote, CreditCard, Info, Lock, MapPin, ShoppingBag } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import { useToast } from '../hooks/useToast';
import { clearLocalCart, fetchCart } from '../redux/slices/cartSlice';
import api, { getErrorMessage } from '../services/api';
import { formatCurrency } from '../utils/format';

const CheckoutPage = () => {
  const { user } = useSelector((state) => state.auth);
  const { items, summary } = useSelector((state) => state.cart);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    postalCode: user?.address?.postalCode || '',
    country: user?.address?.country || 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState('TEST_CARD');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      setShipping((prev) => ({
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
        street: prev.street || user.address?.street || '',
        city: prev.city || user.address?.city || '',
        state: prev.state || user.address?.state || '',
        postalCode: prev.postalCode || user.address?.postalCode || '',
        country: prev.country || user.address?.country || 'India',
      }));
    }
  }, [user]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: shipping,
        paymentMethod,
      });
      dispatch(clearLocalCart());
      toast.success('Order placed successfully!');
      navigate(`/order-success/${data.order._id}`, { state: { order: data.order } });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Checkout failed. Please review your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add products to your cart before proceeding to checkout."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">Checkout</h1>
        <p className="mt-1 text-sm text-slate-500">
          Complete your shipping details and choose a checkout option
        </p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Shipping + Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Address */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <MapPin className="h-5 w-5 text-indigo-600" />
              <h2 className="font-display text-lg font-bold text-slate-900">Shipping Address</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Full Name *</label>
                <input
                  type="text"
                  required
                  value={shipping.fullName}
                  onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Phone Number *</label>
                <input
                  type="text"
                  required
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                  placeholder="+91 9876543210"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Street Address *
              </label>
              <input
                type="text"
                required
                value={shipping.street}
                onChange={(e) => setShipping({ ...shipping, street: e.target.value })}
                placeholder="Flat / House No., Building, Street"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600">City *</label>
                <input
                  type="text"
                  required
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">State *</label>
                <input
                  type="text"
                  required
                  value={shipping.state}
                  onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Postal Code *</label>
                <input
                  type="text"
                  required
                  value={shipping.postalCode}
                  onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-bold text-slate-900">Payment Method</h2>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700 border border-amber-200">
                Demo / Test Mode
              </span>
            </div>

            <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3.5 flex items-start gap-2.5 text-xs text-indigo-800">
              <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
              <p>
                <strong>Portfolio Notice:</strong> No real money or card charges occur here. Choose
                between Cash on Delivery or our clearly marked Simulated Test Checkout.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('TEST_CARD')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                  paymentMethod === 'TEST_CARD'
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/15'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <CreditCard
                  className={`h-5 w-5 mt-0.5 shrink-0 ${
                    paymentMethod === 'TEST_CARD' ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Test Checkout (Simulated)
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Generates a simulated test transaction ID instantly
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                  paymentMethod === 'COD'
                    ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/15'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <Banknote
                  className={`h-5 w-5 mt-0.5 shrink-0 ${
                    paymentMethod === 'COD' ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Cash on Delivery</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Pay in cash or UPI upon delivery
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-bold text-slate-900">Order Summary</h2>
              <Link to="/cart" className="text-xs font-semibold text-indigo-600 hover:underline">
                Edit Cart
              </Link>
            </div>

            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.product._id} className="flex items-center gap-3">
                  <img
                    src={item.product.thumbnail}
                    alt={item.product.title}
                    className="h-12 w-12 rounded-lg object-cover bg-slate-100 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-900">
                      {item.product.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      Qty {item.quantity} × {formatCurrency(item.product.price)}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-slate-900">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span>{formatCurrency(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>{summary.shippingPrice === 0 ? 'FREE' : formatCurrency(summary.shippingPrice)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax (5%)</span>
                <span>{formatCurrency(summary.taxPrice)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-bold text-slate-900">
                <span>Total Payable</span>
                <span className="text-indigo-600">{formatCurrency(summary.totalPrice)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors"
            >
              <Lock className="h-4 w-4" />
              {submitting
                ? 'Placing Order...'
                : paymentMethod === 'TEST_CARD'
                ? `Complete Test Order (${formatCurrency(summary.totalPrice)})`
                : `Place COD Order (${formatCurrency(summary.totalPrice)})`}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
