import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Percent,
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
import { getRecentlyViewed } from '../utils/recentlyViewed';

const HERO_SLIDES = [
  {
    badge: 'Enera — Enjoying Era Shopping',
    title: 'Everything You Love, Delivered Faster',
    subtitle:
      'Shop laptops, studio headphones, smart watches, and everyday essentials with live stock tracking and Gemini AI assistance.',
    ctaLabel: 'Shop All Deals',
    ctaTo: '/products',
    gradient: 'from-slate-900 via-indigo-950 to-slate-900',
    image:
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
  },
  {
    badge: 'Work & Code Smarter',
    title: 'Developer Laptops Under ₹60,000',
    subtitle:
      'Explore high-RAM ultrabooks and coding workstations ready for multitasking, builds, and portability.',
    ctaLabel: 'Browse Laptops',
    ctaTo: '/products?category=Laptops&maxPrice=60000',
    gradient: 'from-indigo-950 via-violet-950 to-slate-900',
    image:
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80',
  },
  {
    badge: 'Gifting Made Effortless',
    title: 'Thoughtful Gifts Under ₹2,000',
    subtitle:
      'Handcrafted ceramic pour-overs, scented candles, and minimalist workspace lamps—ask Enera AI to pick for you.',
    ctaLabel: 'Find Gifts',
    ctaTo: '/products?maxPrice=2000',
    gradient: 'from-slate-900 via-slate-800 to-indigo-950',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
  },
];

const HomePage = () => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [deals, setDeals] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [recommendReason, setRecommendReason] = useState('');
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [loading, setLoading] = useState(true);

  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    setRecentlyViewed(getRecentlyViewed());
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const [catRes, featRes, trendRes, dealsRes, recRes] = await Promise.all([
          api.get('/products/categories'),
          api.get('/products?featured=true&limit=4'),
          api.get('/products?trending=true&limit=4'),
          api.get('/products?maxPrice=2500&sort=rating&limit=4'),
          api.get('/ai/recommendations?limit=4'),
        ]);

        if (!active) return;
        setCategories(catRes.data.categories || []);
        setFeatured(featRes.data.products || []);
        setTrending(trendRes.data.products || []);
        setDeals(dealsRes.data.products || []);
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

  const activeSlide = HERO_SLIDES[slideIdx];

  return (
    <div className="space-y-14 pb-12">
      {/* Amazon-style Hero Banner Carousel */}
      <section className={`relative overflow-hidden bg-gradient-to-r ${activeSlide.gradient} text-white`}>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-amber-300 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{activeSlide.badge}</span>
              </div>

              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {activeSlide.title}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {activeSlide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={activeSlide.ctaTo}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-900 shadow-lg hover:bg-amber-300 transition-colors"
                >
                  <span>{activeSlide.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => dispatch(openAiDrawer())}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span>Ask Enera AI</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-3 backdrop-blur">
                <img
                  src={activeSlide.image}
                  alt={activeSlide.title}
                  className="aspect-[16/10] w-full rounded-xl object-cover"
                />
                <div className="mt-3 flex items-center justify-between px-1">
                  <div className="flex gap-1.5">
                    {HERO_SLIDES.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSlideIdx(i)}
                        aria-label={`Slide ${i + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          i === slideIdx ? 'w-6 bg-amber-400' : 'w-2 bg-white/35'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                      }
                      className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
                      aria-label="Previous slide"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                      className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
                      aria-label="Next slide"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Amazon-style 4 Quick Showcase Cards */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Deals Under ₹2,000',
                desc: 'Coffee sets, smart lamps & gifts',
                to: '/products?maxPrice=2000',
                tag: 'Budget Picks',
              },
              {
                title: 'Laptops & Workstations',
                desc: 'Built for coding, design & study',
                to: '/products?category=Laptops',
                tag: 'Top Tech',
              },
              {
                title: 'Studio Audio & ANC',
                desc: 'Wireless headphones & Hi-Fi buds',
                to: '/products?category=Audio%20%26%20Accessories',
                tag: 'Best Sound',
              },
              {
                title: 'Ask Enera AI Concierge',
                desc: 'Compare specs & get instant advice',
                action: () => dispatch(openAiDrawer()),
                tag: 'AI Powered',
              },
            ].map((card) =>
              card.to ? (
                <Link
                  key={card.title}
                  to={card.to}
                  className="rounded-2xl bg-white p-4 text-slate-900 shadow-md transition-transform hover:-translate-y-0.5"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    {card.tag}
                  </span>
                  <h3 className="mt-1 font-display text-sm font-bold">{card.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{card.desc}</p>
                </Link>
              ) : (
                <button
                  key={card.title}
                  type="button"
                  onClick={card.action}
                  className="rounded-2xl bg-white p-4 text-left text-slate-900 shadow-md transition-transform hover:-translate-y-0.5"
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                    {card.tag}
                  </span>
                  <h3 className="mt-1 font-display text-sm font-bold">{card.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-500">{card.desc}</p>
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Shop by Category</h2>
            <p className="mt-1 text-sm text-slate-500">Explore every department on Enera</p>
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

      {/* Today's Value Deals */}
      {deals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <Percent className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Great Value Deals
                </h2>
                <p className="text-sm text-slate-500">Top-rated finds under ₹2,500</p>
              </div>
            </div>
            <Link
              to="/products?maxPrice=2500"
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              See all deals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {deals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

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
              <p className="text-sm text-slate-500">Best sellers loved by Enera shoppers</p>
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

      {/* Recommended for You */}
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

      {/* Recently Viewed (Amazon Browsing History) */}
      {recentlyViewed.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                Your Recently Viewed Items
              </h2>
              <p className="text-xs text-slate-500">Pick up right where you left off</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewed.slice(0, 4).map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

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
