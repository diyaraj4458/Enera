import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Flame,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  Zap,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/ProductSkeleton';
import { openAiDrawer } from '../redux/slices/aiSlice';
import api from '../services/api';

const HomePage = () => {
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [recommendReason, setRecommendReason] = useState('');
  const [loading, setLoading] = useState(true);

  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const [catRes, featRes, trendRes, recRes] = await Promise.all([
          api.get('/products/categories'),
          api.get('/products?featured=true&limit=4'),
          api.get('/products?trending=true&limit=4'),
          api.get('/ai/recommendations?limit=4'),
        ]);

        if (!active) return;
        setCategories(catRes.data.categories || []);
        setFeatured(featRes.data.products || []);
        setTrending(trendRes.data.products || []);
        setRecommended(recRes.data.products || []);
        setRecommendReason(recRes.data.reason || 'Recommended for you');
      } catch (error) {
        console.error('Failed to load homepage data:', error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHomeData();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  return (
    <div className="space-y-16 pb-10">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(79,70,229,0.09),_transparent_55%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Enera — Enjoying Era Shopping • AI Powered</span>
              </div>

              <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Shop Smarter in the{' '}
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  Enjoying Era
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Discover curated laptops, studio audio, timeless watches, and thoughtful gifts—backed by real-time inventory and our Gemini-powered Enera AI shopping concierge.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700 transition-all"
                >
                  <span>Explore Catalog</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => dispatch(openAiDrawer())}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all"
                >
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  <span>Ask Enera AI</span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-6 max-w-lg">
                <div>
                  <p className="font-display text-xl font-bold text-slate-900">40+</p>
                  <p className="text-xs text-slate-500">Curated Products</p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-slate-900">AI</p>
                  <p className="text-xs text-slate-500">Live Catalog Advice</p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-slate-900">Free</p>
                  <p className="text-xs text-slate-500">Shipping ₹999+</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-3xl border border-slate-200/80 bg-slate-50 p-4 shadow-xl shadow-slate-900/5">
                <img
                  src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80"
                  alt="Enera Curated Workspace & Tech"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
                <div className="mt-4 flex items-center justify-between rounded-2xl bg-white p-4 border border-slate-100">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                      AI Pick of the Week
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">
                      DevBook Air 14 • 16GB / 512GB
                    </p>
                  </div>
                  <Link
                    to="/products?category=Laptops"
                    className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-600 transition-colors"
                  >
                    Shop Laptops
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Shop by Category</h2>
            <p className="mt-1 text-sm text-slate-500">Explore collections tailored for work, sound, and living</p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 6).map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className="group flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-4 text-center transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div className="h-16 w-16 overflow-hidden rounded-xl bg-slate-100">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <h3 className="mt-3 line-clamp-1 text-xs font-semibold text-slate-900 group-hover:text-indigo-600">
                {cat.name}
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-400">{cat.count} items</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">Featured Products</h2>
              <p className="text-sm text-slate-500">Handpicked standouts across the Enera catalog</p>
            </div>
          </div>
          <Link
            to="/products?sort=rating"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Explore <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trending Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Flame className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">Trending Now</h2>
              <p className="text-sm text-slate-500">Most loved picks by Enera shoppers this week</p>
            </div>
          </div>
          <Link
            to="/products?sort=popular"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            See all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {trending.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recommended for You (AI & Activity Powered) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 via-white to-violet-50/60 p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Recommended for You
                </h2>
                <p className="text-sm text-indigo-700 font-medium">{recommendReason}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dispatch(openAiDrawer())}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-indigo-700 border border-indigo-200 hover:bg-indigo-50 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Get Custom AI Picks
            </button>
          </div>

          <div className="mt-6">
            {loading ? (
              <ProductGridSkeleton count={4} />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {recommended.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Complimentary Shipping</h3>
              <p className="text-xs text-slate-500">Free pan-India delivery on orders above ₹999</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Protected Accounts</h3>
              <p className="text-xs text-slate-500">HTTP-only JWT sessions & encrypted credentials</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 shrink-0">
              <Tag className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Transparent Pricing</h3>
              <p className="text-xs text-slate-500">Live MongoDB inventory with real-time stock checks</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
