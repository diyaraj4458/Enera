import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, MapPin, Package, Receipt } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api, { getErrorMessage } from '../services/api';
import { formatCurrency, formatDateTime, getOrderStatusBadge } from '../utils/format';

const OrderSuccessPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order && order._id === id) return;
    let active = true;
    const fetchOrder = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/orders/${id}`);
        if (active) setOrder(data.order);
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Could not load order details.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchOrder();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="h-64 rounded-3xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h2 className="text-xl font-bold text-slate-900">{error || 'Order not found'}</h2>
        <Link
          to="/profile"
          className="mt-4 inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Confirmation Banner */}
      <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Thank you! Your Enera order is confirmed
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Order Reference: <span className="font-bold text-slate-900">{order.orderNumber}</span> •{' '}
          Placed on {formatDateTime(order.createdAt)}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${getOrderStatusBadge(
              order.orderStatus
            )}`}
          >
            Status: {order.orderStatus}
          </span>
          <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
            {order.paymentMethod === 'TEST_CARD'
              ? `Simulated Test Payment (${order.paymentInfo?.transactionId})`
              : 'Cash on Delivery'}
          </span>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* Purchased Products */}
        <div className="md:col-span-7 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Package className="h-5 w-5 text-indigo-600" />
            <h2 className="font-display text-base font-bold text-slate-900">Purchased Products</h2>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4 py-3.5">
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  className="h-14 w-14 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">
                    Qty {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
                <span className="text-sm font-bold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Summary & Address */}
        <div className="md:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Receipt className="h-5 w-5 text-indigo-600" />
              <h2 className="font-display text-base font-bold text-slate-900">Payment Summary</h2>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span>{formatCurrency(order.itemsPrice)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>
                  {order.shippingPrice === 0 ? 'FREE' : formatCurrency(order.shippingPrice)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax</span>
                <span>{formatCurrency(order.taxPrice)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2.5 font-bold text-slate-900">
                <span>Order Total</span>
                <span className="text-indigo-600">{formatCurrency(order.totalPrice)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <MapPin className="h-5 w-5 text-indigo-600" />
              <h2 className="font-display text-base font-bold text-slate-900">Delivery Address</h2>
            </div>
            <p className="pt-1 text-sm font-semibold text-slate-900">
              {order.shippingAddress?.fullName}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {order.shippingAddress?.street}
              <br />
              {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
              {order.shippingAddress?.postalCode}
              <br />
              {order.shippingAddress?.country}
            </p>
            <p className="text-xs text-slate-500">Phone: {order.shippingAddress?.phone}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          View Order History
        </Link>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Continue Shopping
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
