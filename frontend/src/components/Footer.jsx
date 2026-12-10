import { ShoppingBag, Sparkles, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { openAiDrawer } from '../redux/slices/aiSlice';

const Footer = () => {
  const dispatch = useDispatch();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <span className="font-display text-lg font-extrabold text-slate-900">Enera</span>
                <p className="text-[11px] text-slate-400">Enjoying Era Shopping</p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-500">
              Curated modern commerce powered by MongoDB, Express, React, and Gemini AI shopping assistance.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Shop</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-500">
              <li>
                <Link to="/products" className="hover:text-indigo-600 transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?category=Laptops" className="hover:text-indigo-600 transition-colors">
                  Laptops
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Audio%20%26%20Accessories"
                  className="hover:text-indigo-600 transition-colors"
                >
                  Audio & Headphones
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Fragrances%20%26%20Gifts"
                  className="hover:text-indigo-600 transition-colors"
                >
                  Gifts & Lifestyle
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Account</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-500">
              <li>
                <Link to="/profile" className="hover:text-indigo-600 transition-colors">
                  My Profile & Orders
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-indigo-600 transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-indigo-600 transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => dispatch(openAiDrawer())}
                  className="inline-flex items-center gap-1.5 font-medium text-indigo-600 hover:text-indigo-700"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ask Enera AI
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">Why Enera</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-500">
              <li className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>Free delivery over ₹999</span>
              </li>
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>Secure JWT cookie sessions</span>
              </li>
              <li className="flex items-center gap-2.5">
                <RotateCcw className="h-4 w-4 text-indigo-600 shrink-0" />
                <span>COD & Test Checkout modes</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Enera — Enjoying Era Shopping. Built with the MERN Stack.</p>
          <p>Portfolio Demo Storefront • Simulated Test Checkout</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
