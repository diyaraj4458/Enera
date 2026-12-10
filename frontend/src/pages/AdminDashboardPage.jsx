import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Edit3,
  IndianRupee,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useToast } from '../hooks/useToast';
import api, { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate, getOrderStatusBadge } from '../utils/format';

const EMPTY_PRODUCT_FORM = {
  title: '',
  description: '',
  price: '',
  discountPercentage: '0',
  category: 'Laptops',
  brand: 'Enera Select',
  thumbnail: '',
  stock: '10',
  isFeatured: false,
  isTrending: false,
};

const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const AdminDashboardPage = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');

  const [statsData, setStatsData] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  const loadDashboard = async () => {
    try {
      const [dashRes, prodRes, ordRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/products?limit=50&sort=newest'),
        api.get(`/admin/orders?limit=40&status=${orderStatusFilter}`),
      ]);
      setStatsData(dashRes.data);
      setProducts(prodRes.data.products || []);
      setOrders(ordRes.data.orders || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load admin data'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [orderStatusFilter]);

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_PRODUCT_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      title: product.title || '',
      description: product.description || '',
      price: String(product.price ?? ''),
      discountPercentage: String(product.discountPercentage ?? 0),
      category: product.category || 'Laptops',
      brand: product.brand || '',
      thumbnail: product.thumbnail || '',
      stock: String(product.stock ?? 0),
      isFeatured: Boolean(product.isFeatured),
      isTrending: Boolean(product.isTrending),
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPercentage: Number(form.discountPercentage) || 0,
        stock: parseInt(form.stock, 10) || 0,
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
        toast.success('Product updated successfully!');
      } else {
        await api.post('/products', payload);
        toast.success('New product added to Enera catalog!');
      }
      setModalOpen(false);
      await loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save product'));
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.title}"? This action cannot be undone.`)) return;
    try {
      await api.delete(`/products/${product._id}`);
      toast.info(`Deleted "${product.title}"`);
      await loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete product'));
    }
  };

  const handleQuickStockAdjust = async (product, delta) => {
    const nextStock = Math.max(0, (product.stock || 0) + delta);
    try {
      await api.put(`/products/${product._id}`, {
        title: product.title,
        description: product.description,
        price: product.price,
        discountPercentage: product.discountPercentage || 0,
        category: product.category,
        brand: product.brand,
        thumbnail: product.thumbnail,
        stock: nextStock,
      });
      toast.success(`Updated stock for "${product.title}" to ${nextStock}`);
      await loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update stock'));
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      await api.put(`/admin/orders/${orderId}`, { orderStatus: newStatus });
      toast.success(`Order status updated to ${newStatus}`);
      await loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update order status'));
    }
  };

  const stats = statsData?.stats || {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Enera Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage catalog inventory, process customer orders, and monitor store metrics
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'overview', label: 'Overview & Stats', icon: BarChart3 },
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 animate-pulse">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="mt-8 space-y-8">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Total Revenue
                    </span>
                    <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                      <IndianRupee className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">
                    {formatCurrency(stats.totalRevenue || 0)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Avg. order: {formatCurrency(stats.averageOrderValue || 0)}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Total Orders
                    </span>
                    <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                      <ShoppingCart className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">
                    {stats.totalOrders || 0}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Pending: {stats.ordersByStatus?.Pending || 0} • Delivered:{' '}
                    {stats.ordersByStatus?.Delivered || 0}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Catalog Size
                    </span>
                    <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                      <Package className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">
                    {stats.totalProducts || 0}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {stats.lowStockCount || 0} low stock alerts
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Shoppers
                    </span>
                    <div className="rounded-lg bg-sky-50 p-2 text-sky-600">
                      <Users className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">
                    {stats.totalUsers || 0}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">Registered customer accounts</p>
                </div>
              </div>

              {/* Low Stock & Recent Orders */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Low Stock Inventory Alerts
                    </h2>
                  </div>
                  <div className="mt-4 space-y-3">
                    {(statsData?.lowStockProducts || []).length === 0 ? (
                      <p className="text-sm text-slate-500">All products are well-stocked!</p>
                    ) : (
                      statsData.lowStockProducts.map((p) => (
                        <div
                          key={p._id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={p.thumbnail}
                              alt={p.title}
                              className="h-10 w-10 rounded-lg object-cover bg-slate-100 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-slate-900">
                                {p.title}
                              </p>
                              <p className="text-[11px] text-rose-600 font-semibold">
                                Only {p.stock} left
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleQuickStockAdjust(p, 10)}
                            className="shrink-0 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                          >
                            +10 Stock
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <h2 className="border-b border-slate-100 pb-3 font-display text-base font-bold text-slate-900">
                    Recent Orders
                  </h2>
                  <div className="mt-4 space-y-3">
                    {(statsData?.recentOrders || []).length === 0 ? (
                      <p className="text-sm text-slate-500">No orders placed yet.</p>
                    ) : (
                      statsData.recentOrders.map((ord) => (
                        <div
                          key={ord._id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
                        >
                          <div>
                            <p className="text-xs font-bold text-slate-900">{ord.orderNumber}</p>
                            <p className="text-[11px] text-slate-500">
                              {ord.user?.name || 'Customer'} • {formatDate(ord.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getOrderStatusBadge(
                                ord.orderStatus
                              )}`}
                            >
                              {ord.orderStatus}
                            </span>
                            <span className="text-xs font-bold text-slate-900">
                              {formatCurrency(ord.totalPrice)}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS & INVENTORY */}
          {activeTab === 'products' && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3.5">Product</th>
                      <th className="px-4 py-3.5">Category</th>
                      <th className="px-4 py-3.5">Price</th>
                      <th className="px-4 py-3.5">Inventory</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {products.map((prod) => (
                      <tr key={prod._id} className="hover:bg-slate-50/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={prod.thumbnail}
                              alt={prod.title}
                              className="h-11 w-11 rounded-lg object-cover bg-slate-100 shrink-0"
                            />
                            <div className="max-w-xs">
                              <p className="truncate text-xs font-bold text-slate-900">
                                {prod.title}
                              </p>
                              <p className="text-[11px] text-slate-400">{prod.brand}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">{prod.category}</td>
                        <td className="px-4 py-3 text-xs font-semibold text-slate-900">
                          {formatCurrency(prod.price)}
                          {prod.discountPercentage > 0 && (
                            <span className="ml-1.5 text-[11px] text-emerald-600">
                              (-{prod.discountPercentage}%)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleQuickStockAdjust(prod, -1)}
                              className="h-6 w-6 rounded border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
                            >
                              -
                            </button>
                            <span
                              className={`min-w-8 text-center text-xs font-bold ${
                                prod.stock <= 5 ? 'text-rose-600' : 'text-slate-900'
                              }`}
                            >
                              {prod.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickStockAdjust(prod, 1)}
                              className="h-6 w-6 rounded border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(prod)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
                              title="Edit product"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(prod)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:border-rose-300 hover:text-rose-600"
                              title="Delete product"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS */}
          {activeTab === 'orders' && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {['all', ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderStatusFilter(st)}
                    className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                      orderStatusFilter === st
                        ? 'bg-slate-900 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3.5">Order ID</th>
                        <th className="px-4 py-3.5">Customer</th>
                        <th className="px-4 py-3.5">Date</th>
                        <th className="px-4 py-3.5">Payment</th>
                        <th className="px-4 py-3.5">Total</th>
                        <th className="px-4 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                            No orders found for this filter.
                          </td>
                        </tr>
                      ) : (
                        orders.map((ord) => (
                          <tr key={ord._id} className="hover:bg-slate-50/60">
                            <td className="px-4 py-3 text-xs font-bold text-slate-900">
                              {ord.orderNumber}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              <p className="font-semibold text-slate-900">
                                {ord.user?.name || ord.shippingAddress?.fullName}
                              </p>
                              <p className="text-[11px] text-slate-400">{ord.user?.email}</p>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-500">
                              {formatDate(ord.createdAt)}
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600">
                              {ord.paymentMethod === 'TEST_CARD' ? 'Test Card' : 'COD'}
                            </td>
                            <td className="px-4 py-3 text-xs font-bold text-slate-900">
                              {formatCurrency(ord.totalPrice)}
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={ord.orderStatus}
                                onChange={(e) => handleOrderStatusChange(ord._id, e.target.value)}
                                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold focus:outline-none ${getOrderStatusBadge(
                                  ord.orderStatus
                                )}`}
                              >
                                {ORDER_STATUSES.map((s) => (
                                  <option key={s} value={s} className="bg-white text-slate-900">
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Product Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Category *</label>
                  <input
                    type="text"
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Brand</label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Price (₹) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Discount %</label>
                  <input
                    type="number"
                    min="0"
                    max="95"
                    value={form.discountPercentage}
                    onChange={(e) => setForm({ ...form, discountPercentage: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Stock *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Thumbnail URL *</label>
                <input
                  type="url"
                  required
                  value={form.thumbnail}
                  onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  Featured Product
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.isTrending}
                    onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  Trending Product
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400"
                >
                  {savingProduct ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
