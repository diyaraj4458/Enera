import { useEffect, useState } from 'react';
import {
  Heart,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { toggleAiDrawer } from '../redux/slices/aiSlice';
import { logoutUser } from '../redux/slices/authSlice';
import { clearLocalCart } from '../redux/slices/cartSlice';
import { clearLocalWishlist } from '../redux/slices/wishlistSlice';
import api from '../services/api';

const Navbar = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchCategory, setSearchCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();

  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const cartCount = useSelector((state) => state.cart.summary?.totalItems || 0);
  const wishlistCount = useSelector((state) => state.wishlist.products?.length || 0);

  useEffect(() => {
    api
      .get('/products/categories')
      .then((res) => setCategories(res.data.categories || []))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (searchCategory !== 'all') params.set('category', searchCategory);
    const qs = params.toString();
    navigate(qs ? `/products?${qs}` : '/products');
    setMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(clearLocalCart());
    dispatch(clearLocalWishlist());
    toast.info('You have been logged out.');
    setMobileMenuOpen(false);
    navigate('/');
  };

  const deliveryLocation = user?.address?.city
    ? `${user.address.city}${user.address.postalCode ? ` ${user.address.postalCode}` : ''}`
    : 'India';

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Main Amazon-style Top Header */}
      <div className="bg-slate-900 text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Logo + Deliver To */}
          <div className="flex items-center gap-4 shrink-0">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-display text-lg font-extrabold tracking-tight text-white leading-none">
                  Enera
                </span>
                <span className="hidden sm:block text-[10px] font-medium tracking-wide text-indigo-300">
                  Enjoying Era Shopping
                </span>
              </div>
            </Link>

            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              className="hidden xl:flex items-center gap-1.5 rounded-lg px-2 py-1 text-left hover:bg-slate-800 transition-colors"
            >
              <MapPin className="h-4 w-4 text-amber-400 shrink-0" />
              <div className="leading-tight">
                <span className="block text-[10px] text-slate-400">
                  Deliver to {isAuthenticated ? user?.name?.split(' ')[0] : 'Guest'}
                </span>
                <span className="block text-xs font-semibold text-white">{deliveryLocation}</span>
              </div>
            </Link>
          </div>

          {/* Amazon-style Category Scoped Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl">
            <div className="flex w-full overflow-hidden rounded-xl border border-slate-700 bg-white focus-within:ring-2 focus-within:ring-amber-400">
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                aria-label="Search category"
                className="max-w-[140px] border-r border-slate-200 bg-slate-100 px-2.5 py-2 text-xs font-medium text-slate-700 focus:outline-none"
              >
                <option value="all">All</option>
                {categories.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Enera for laptops, headphones, watches, gifts..."
                className="flex-1 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="flex items-center justify-center bg-amber-400 px-4 text-slate-900 hover:bg-amber-300 transition-colors"
              >
                <Search className="h-4 w-4 stroke-[2.5]" />
              </button>
            </div>
          </form>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => dispatch(toggleAiDrawer())}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-400/40 bg-indigo-600/90 px-2.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
              title="Open Enera AI Shopping Assistant"
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden sm:inline">Enera AI</span>
            </button>

            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-amber-400 px-2.5 py-2 text-xs font-bold text-slate-900 hover:bg-amber-300 transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}

            {isAuthenticated ? (
              <div className="hidden lg:flex items-center gap-1">
                <Link
                  to="/profile"
                  className="rounded-lg px-2.5 py-1 text-left hover:bg-slate-800 transition-colors leading-tight"
                >
                  <span className="block text-[10px] text-slate-300">
                    Hello, {user?.name?.split(' ')[0]}
                  </span>
                  <span className="block text-xs font-bold text-white">Account & Orders</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 hover:bg-slate-800 hover:text-rose-400 transition-colors"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="rounded-lg px-2.5 py-1.5 text-left hover:bg-slate-800 transition-colors leading-tight"
                >
                  <span className="block text-[10px] text-slate-300">Hello, Sign in</span>
                  <span className="block text-xs font-bold text-white">Account & Lists</span>
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <Link
              to="/wishlist"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-200 hover:bg-slate-800 transition-colors"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-slate-100 hover:bg-slate-800 transition-colors"
              aria-label="Shopping Cart"
            >
              <div className="relative">
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-slate-900">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline text-xs font-bold">Cart</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-200 hover:bg-slate-800 lg:hidden"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Amazon-style Secondary Category Sub-Navigation Bar */}
      <div className="hidden lg:block bg-slate-800 text-slate-200 border-t border-slate-700/60">
        <div className="mx-auto flex h-10 max-w-7xl items-center gap-5 overflow-x-auto px-4 text-xs font-medium sm:px-6 lg:px-8">
          <Link to="/products" className="shrink-0 font-semibold text-white hover:text-amber-300">
            All Products
          </Link>
          <Link to="/products?sort=rating" className="shrink-0 hover:text-amber-300">
            Best Sellers
          </Link>
          <Link to="/products?maxPrice=2000" className="shrink-0 text-amber-300 font-semibold hover:text-amber-200">
            Deals Under ₹2,000
          </Link>
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="shrink-0 hover:text-amber-300 transition-colors"
            >
              {cat.name}
            </Link>
          ))}
          <Link
            to={isAuthenticated ? '/profile' : '/login'}
            className="ml-auto inline-flex shrink-0 items-center gap-1 text-slate-300 hover:text-white"
          >
            <Package className="h-3.5 w-3.5" />
            Track Orders
          </Link>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-700 bg-slate-900 px-4 py-4 text-slate-200 lg:hidden space-y-4">
          <form onSubmit={handleSearch} className="md:hidden">
            <div className="flex overflow-hidden rounded-xl bg-white">
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Enera..."
                className="flex-1 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none"
              />
              <button
                type="submit"
                className="bg-amber-400 px-4 text-slate-900"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="flex flex-col gap-1.5 text-sm">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-800"
            >
              Home
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-800"
            >
              All Products
            </Link>
            <Link
              to="/products?maxPrice=2000"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-amber-300 hover:bg-slate-800"
            >
              Deals Under ₹2,000
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-800"
            >
              Wishlist ({wishlistCount})
            </Link>
            <Link
              to="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-800"
            >
              Cart ({cartCount})
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 hover:bg-slate-800"
                >
                  Account & Orders ({user?.name})
                </Link>
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg bg-amber-400 px-3 py-2 font-bold text-slate-900"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2 text-left text-rose-400 hover:bg-slate-800"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-xl border border-slate-700 py-2 text-center text-sm font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-xl bg-indigo-600 py-2 text-center text-sm font-semibold text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
