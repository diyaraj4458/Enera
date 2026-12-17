import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Database,
  Edit3,
  Heart,
  IndianRupee,
  Package,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { useToast } from '../hooks/useToast';
import api, { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate, formatDateTime, getOrderStatusBadge } from '../utils/format';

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

const API_ENDPOINTS_TO_TEST = [
  { label: 'Health Check', method: 'GET', path: '/health' },
  { label: 'Products Catalog', method: 'GET', path: '/products?limit=4' },
  { label: 'Product Categories', method: 'GET', path: '/products/categories' },
  { label: 'AI Recommendations', method: 'GET', path: '/ai/recommendations?limit=4' },
  { label: 'Admin Dashboard Stats', method: 'GET', path: '/admin/dashboard' },
  { label: 'Admin Users & Activity', method: 'GET', path: '/admin/users' },
];

const AdminDashboardPage = () => {
  const toast = useToast();
  const currentUser = useSelector((state) => state.auth.user);
  const [activeTab, setActiveTab] = useState('overview');

  const [statsData, setStatsData] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [expandedUserId, setExpandedUserId] = useState(null);
  const [userSearch, setUserSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  const [syncingApi, setSyncingApi] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState(null);
  const [apiTestOutput, setApiTestOutput] = useState(null);
  const [testingEndpoint, setTestingEndpoint] = useState('');

  const loadDashboard = async () => {
    try {
      const [dashRes, prodRes, ordRes, usersRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/products?limit=50&sort=newest'),
        api.get(`/admin/orders?limit=40&status=${orderStatusFilter}`),
        api.get('/admin/users'),
      ]);
      setStatsData(dashRes.data);
      setProducts(prodRes.data.products || []);
      setOrders(ordRes.data.orders || []);
      setUsers(usersRes.data.users || []);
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

  const handleToggleUserRole = async (targetUser) => {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change ${targetUser.email} role from ${targetUser.role} to ${nextRole}?`)) {
      return;
    }
    try {
      await api.put(`/admin/users/${targetUser._id}/role`, { role: nextRole });
      toast.success(`Updated ${targetUser.email} to ${nextRole}`);
      await loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update user role'));
    }
  };

  const handleSyncExternalApi = async () => {
    setSyncingApi(true);
    try {
      const { data } = await api.post('/admin/import-external');
      setLastSyncResult(data);
      toast.success(data.message);
      await loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'External API sync failed'));
    } finally {
      setSyncingApi(false);
    }
  };

  const handleTestEndpoint = async (ep) => {
    setTestingEndpoint(ep.path);
    const start = performance.now();
    try {
      const { data, status } = await api.get(ep.path);
      const ms = Math.round(performance.now() - start);
      setApiTestOutput({
        path: `/api${ep.path}`,
        status,
        ms,
        data,
      });
    } catch (err) {
      const ms = Math.round(performance.now() - start);
      setApiTestOutput({
        path: `/api${ep.path}`,
        status: err?.response?.status || 500,
        ms,
        error: getErrorMessage(err),
      });
    } finally {
      setTestingEndpoint('');
    }
  };

  const stats = statsData?.stats || {};

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q) ||
      p.brand?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Enera Admin Command Center
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Full store visibility: accounts, purchases, carts, wishlists, inventory, and API sync
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={syncingApi}
            onClick={handleSyncExternalApi}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-4 w-4 ${syncingApi ? 'animate-spin' : ''}`} />
            {syncingApi ? 'Syncing API...' : 'Sync DummyJSON API'}
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'overview', label: 'Overview & Analytics', icon: BarChart3 },
          { id: 'users', label: `Accounts & Purchases (${users.length})`, icon: Users },
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
          { id: 'api', label: 'API & Data Explorer', icon: Database },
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
                      Accounts & Activity
                    </span>
                    <div className="rounded-lg bg-sky-50 p-2 text-sky-600">
                      <Users className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">
                    {(stats.totalUsers || 0) + (stats.totalAdmins || 0)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {stats.activeCartsCount || 0} active carts • {stats.activeWishlistsCount || 0} wishlists
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Catalog & Reviews
                    </span>
                    <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                      <Package className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-3 font-display text-2xl font-extrabold text-slate-900">
                    {stats.totalProducts || 0}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {stats.lowStockCount || 0} low stock • {stats.totalReviews || 0} reviews
                  </p>
                </div>
              </div>

              {/* Top Selling + Low Stock + Recent Orders */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <TrendingUp className="h-5 w-5 text-indigo-600" />
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Top Selling Products
                    </h2>
                  </div>
                  <div className="mt-4 space-y-3">
                    {(statsData?.topSellingProducts || []).length === 0 ? (
                      <p className="text-sm text-slate-500">No sales recorded yet.</p>
                    ) : (
                      statsData.topSellingProducts.map((item) => (
                        <div
                          key={item._id || item.title}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              className="h-10 w-10 rounded-lg object-cover bg-slate-100 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-slate-900">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {item.unitsSold} unit{item.unitsSold > 1 ? 's' : ''} sold
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-emerald-600 shrink-0">
                            {formatCurrency(item.revenue)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Low Stock Alerts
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
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getOrderStatusBadge(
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

          {/* TAB 2: ACCOUNTS, PURCHASES, CARTS & WISHLISTS */}
          {activeTab === 'users' && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-full max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search accounts by name, email, or role..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Click any account row to inspect purchased items, orders, active cart, and wishlist
                </p>
              </div>

              <div className="space-y-3">
                {filteredUsers.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    No accounts match your search.
                  </div>
                ) : (
                  filteredUsers.map((u) => {
                    const isExpanded = expandedUserId === u._id;
                    const isSelf = u._id === currentUser?._id;
                    return (
                      <div
                        key={u._id}
                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-sm"
                      >
                        {/* Account Summary Header */}
                        <div
                          onClick={() => setExpandedUserId(isExpanded ? null : u._id)}
                          className="flex cursor-pointer flex-wrap items-center justify-between gap-4 p-4 hover:bg-slate-50/70"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`flex h-10 w-10 items-center justify-center rounded-xl font-bold text-sm shrink-0 ${
                                u.role === 'admin'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-indigo-50 text-indigo-700'
                              }`}
                            >
                              {u.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="truncate text-sm font-bold text-slate-900">
                                  {u.name}
                                </p>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                    u.role === 'admin'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {u.role}
                                </span>
                                {isSelf && (
                                  <span className="text-[10px] font-semibold text-indigo-600">
                                    (You)
                                  </span>
                                )}
                              </div>
                              <p className="truncate text-xs text-slate-500">
                                {u.email} • Joined {formatDate(u.createdAt)}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
                            <div className="text-center">
                              <p className="text-slate-400">Orders</p>
                              <p className="font-bold text-slate-900">{u.totalOrders}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-slate-400">Spent</p>
                              <p className="font-bold text-emerald-600">
                                {formatCurrency(u.totalSpent)}
                              </p>
                            </div>
                            <div className="text-center">
                              <p className="text-slate-400">In Cart</p>
                              <p className="font-bold text-indigo-600">{u.cartItems.length}</p>
                            </div>
                            <div className="text-center">
                              <p className="text-slate-400">Wishlist</p>
                              <p className="font-bold text-rose-600">{u.wishlistItems.length}</p>
                            </div>

                            {!isSelf && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleUserRole(u);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-600"
                              >
                                <Shield className="h-3.5 w-3.5" />
                                {u.role === 'admin' ? 'Make User' : 'Make Admin'}
                              </button>
                            )}

                            {isExpanded ? (
                              <ChevronUp className="h-4 w-4 text-slate-400" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-slate-400" />
                            )}
                          </div>
                        </div>

                        {/* Expanded Customer Intelligence Drawer */}
                        {isExpanded && (
                          <div className="border-t border-slate-100 bg-slate-50/70 p-5 space-y-6">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
                              <div className="rounded-xl border border-slate-200 bg-white p-4">
                                <p className="font-semibold uppercase tracking-wider text-slate-400">
                                  Contact & Address
                                </p>
                                <p className="mt-2 font-semibold text-slate-900">
                                  Phone: {u.phone || 'Not provided'}
                                </p>
                                <p className="mt-1 text-slate-600">
                                  {u.address?.street
                                    ? `${u.address.street}, ${u.address.city}, ${u.address.state} ${u.address.postalCode}, ${u.address.country}`
                                    : 'No shipping address saved yet'}
                                </p>
                              </div>

                              {/* Current Cart */}
                              <div className="rounded-xl border border-slate-200 bg-white p-4">
                                <div className="flex items-center justify-between">
                                  <p className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-indigo-600">
                                    <ShoppingBag className="h-3.5 w-3.5" />
                                    Current Cart ({u.cartItems.length})
                                  </p>
                                  {u.cartSubtotal > 0 && (
                                    <span className="font-bold text-slate-900">
                                      {formatCurrency(u.cartSubtotal)}
                                    </span>
                                  )}
                                </div>
                                {u.cartItems.length === 0 ? (
                                  <p className="mt-2 text-slate-400">Cart is empty</p>
                                ) : (
                                  <ul className="mt-2 space-y-1.5 max-h-28 overflow-y-auto">
                                    {u.cartItems.map((ci) => (
                                      <li
                                        key={ci.productId}
                                        className="flex justify-between gap-2 text-slate-700"
                                      >
                                        <span className="truncate">
                                          {ci.quantity}× {ci.title}
                                        </span>
                                        <span className="font-semibold shrink-0">
                                          {formatCurrency(ci.price * ci.quantity)}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>

                              {/* Current Wishlist */}
                              <div className="rounded-xl border border-slate-200 bg-white p-4">
                                <p className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-rose-600">
                                  <Heart className="h-3.5 w-3.5" />
                                  Saved Wishlist ({u.wishlistItems.length})
                                </p>
                                {u.wishlistItems.length === 0 ? (
                                  <p className="mt-2 text-slate-400">Wishlist is empty</p>
                                ) : (
                                  <ul className="mt-2 space-y-1.5 max-h-28 overflow-y-auto">
                                    {u.wishlistItems.map((wi) => (
                                      <li
                                        key={wi._id}
                                        className="flex justify-between gap-2 text-slate-700"
                                      >
                                        <span className="truncate">{wi.title}</span>
                                        <span className="font-semibold shrink-0">
                                          {formatCurrency(wi.price)}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>

                            {/* Purchased Products + Orders List */}
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                              <div className="rounded-xl border border-slate-200 bg-white p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                  What They Purchased ({u.purchasedItems.length} unique products)
                                </p>
                                {u.purchasedItems.length === 0 ? (
                                  <p className="mt-2 text-xs text-slate-400">
                                    No completed/active purchases yet.
                                  </p>
                                ) : (
                                  <div className="mt-3 space-y-2 max-h-52 overflow-y-auto">
                                    {u.purchasedItems.map((pi, idx) => (
                                      <div
                                        key={idx}
                                        className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-2"
                                      >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                          <img
                                            src={pi.thumbnail}
                                            alt={pi.title}
                                            className="h-9 w-9 rounded-lg object-cover bg-slate-100 shrink-0"
                                          />
                                          <div className="min-w-0">
                                            <p className="truncate text-xs font-semibold text-slate-900">
                                              {pi.title}
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                              Total Qty: {pi.totalQty}
                                            </p>
                                          </div>
                                        </div>
                                        <span className="text-xs font-bold text-slate-900 shrink-0">
                                          {formatCurrency(pi.totalSpent)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div className="rounded-xl border border-slate-200 bg-white p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                  Order History ({u.orders.length})
                                </p>
                                {u.orders.length === 0 ? (
                                  <p className="mt-2 text-xs text-slate-400">No orders placed yet.</p>
                                ) : (
                                  <div className="mt-3 space-y-2 max-h-52 overflow-y-auto">
                                    {u.orders.map((ord) => (
                                      <div
                                        key={ord._id}
                                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 p-2.5 text-xs"
                                      >
                                        <div>
                                          <p className="font-bold text-slate-900">
                                            {ord.orderNumber}
                                          </p>
                                          <p className="text-[11px] text-slate-500">
                                            {formatDateTime(ord.createdAt)} •{' '}
                                            {ord.paymentMethod === 'TEST_CARD' ? 'Test Card' : 'COD'}
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <span
                                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getOrderStatusBadge(
                                              ord.orderStatus
                                            )}`}
                                          >
                                            {ord.orderStatus}
                                          </span>
                                          <span className="font-bold text-slate-900">
                                            {formatCurrency(ord.totalPrice)}
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 3: PRODUCTS & INVENTORY */}
          {activeTab === 'products' && (
            <div className="mt-6 space-y-4">
              <div className="relative max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search catalog products..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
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
                      {filteredProducts.map((prod) => (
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
            </div>
          )}

          {/* TAB 4: ORDERS */}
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
                        <th className="px-4 py-3.5">Items Purchased</th>
                        <th className="px-4 py-3.5">Date</th>
                        <th className="px-4 py-3.5">Payment</th>
                        <th className="px-4 py-3.5">Total</th>
                        <th className="px-4 py-3.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-500">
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
                            <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">
                              <p className="truncate">
                                {(ord.items || []).map((i) => `${i.quantity}× ${i.title}`).join(', ')}
                              </p>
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

          {/* TAB 5: API & DATA EXPLORER (FOR LEARNING) */}
          {activeTab === 'api' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-5">
                {/* External API Sync Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-5 w-5 text-indigo-600" />
                    <h2 className="font-display text-base font-bold text-slate-900">
                      External Product API Sync (DummyJSON)
                    </h2>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-500">
                    Fetches live products from <code className="rounded bg-slate-100 px-1 py-0.5">https://dummyjson.com/products</code> through the Express backend, normalizes categories & INR pricing, and upserts missing items into MongoDB.
                  </p>
                  <button
                    type="button"
                    disabled={syncingApi}
                    onClick={handleSyncExternalApi}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400"
                  >
                    <RefreshCw className={`h-4 w-4 ${syncingApi ? 'animate-spin' : ''}`} />
                    {syncingApi ? 'Fetching & Syncing...' : 'Run Live DummyJSON Sync Now'}
                  </button>

                  {lastSyncResult && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 space-y-1">
                      <p className="font-bold">{lastSyncResult.message}</p>
                      <p>
                        Fetched from API: {lastSyncResult.externalFetchedCount} • Total in MongoDB:{' '}
                        {lastSyncResult.totalProducts}
                      </p>
                    </div>
                  )}
                </div>

                {/* Live Endpoint Tester */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
                  <div className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-emerald-600" />
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Live REST API Endpoint Tester
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500">
                    Click any endpoint to execute a live Axios request with your HTTP-only JWT cookie and inspect the JSON response.
                  </p>
                  <div className="space-y-2 pt-1">
                    {API_ENDPOINTS_TO_TEST.map((ep) => (
                      <button
                        key={ep.path}
                        type="button"
                        disabled={testingEndpoint === ep.path}
                        onClick={() => handleTestEndpoint(ep)}
                        className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-left text-xs hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
                      >
                        <div>
                          <span className="mr-2 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            {ep.method}
                          </span>
                          <span className="font-semibold text-slate-900">{ep.label}</span>
                          <span className="ml-2 font-mono text-[11px] text-slate-400">
                            /api{ep.path}
                          </span>
                        </div>
                        <span className="text-[11px] font-semibold text-indigo-600">
                          {testingEndpoint === ep.path ? 'Running...' : 'Test'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* JSON Response Inspector */}
              <div className="lg:col-span-7">
                <div className="h-full rounded-2xl border border-slate-200 bg-slate-900 p-5 text-slate-100 flex flex-col">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="font-mono text-xs font-semibold text-amber-300">
                      {apiTestOutput ? apiTestOutput.path : 'JSON Response Inspector'}
                    </span>
                    {apiTestOutput && (
                      <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                        HTTP {apiTestOutput.status} • {apiTestOutput.ms}ms
                      </span>
                    )}
                  </div>
                  <pre className="mt-4 flex-1 max-h-[540px] overflow-auto font-mono text-xs leading-relaxed text-slate-300">
                    {apiTestOutput
                      ? JSON.stringify(apiTestOutput.data || apiTestOutput.error, null, 2)
                      : '// Select an endpoint on the left to inspect its live JSON payload and response time.'}
                  </pre>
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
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
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none"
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
