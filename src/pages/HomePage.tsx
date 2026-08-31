import React from 'react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/sampleProducts';
import { ProductCard } from '../components/ProductCard';
import { 
  ArrowRight, 
  Sparkles, 
  Flame, 
  ShieldCheck, 
  Truck, 
  Clock, 
  Tag, 
  Star,
  CheckCircle2
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { products, setCurrentPage, setSelectedCategory, setSelectedProductId } = useStore();

  const featuredProducts = products.filter(p => p.featured).slice(0, 8);
  const dealOfTheDay = products[0]; // Sony headphones

  const handleCategoryClick = (catId: string) => {
    setSelectedCategory(catId);
    setCurrentPage('products');
  };

  return (
    <div className="space-y-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white shadow-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent"></div>
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-16 sm:py-24 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              <span>Summer Tech & Lifestyle Sale — Up to 35% Off</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Premium Essentials for <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-300 to-sky-300">Modern Living</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              Discover curated electronics, luxury apparel, wellness essentials, and home goods. Built with real-time REST backend sync, dynamic cart, secure checkout, and full admin tools.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                id="hero-shop-now-btn"
                onClick={() => {
                  setSelectedCategory('all');
                  setCurrentPage('products');
                }}
                className="px-7 py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all hover:gap-3"
              >
                <span>Shop Catalog Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="hero-view-deals-btn"
                onClick={() => {
                  setSelectedCategory('Electronics');
                  setCurrentPage('products');
                }}
                className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm border border-white/20 backdrop-blur-md transition-colors"
              >
                View Top Deals
              </button>
            </div>

            {/* Quick stats pills */}
            <div className="pt-6 border-t border-slate-800/80 flex flex-wrap items-center gap-6 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>100% Authentic Products</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-sky-400" />
                <span>Fast Express Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
                <span>Verified SQLite DB</span>
              </div>
            </div>
          </div>

          {/* Hero Right Visual Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-sm rounded-3xl bg-gradient-to-b from-white/15 to-white/5 p-4 backdrop-blur-xl border border-white/20 shadow-2xl">
              <div className="relative aspect-4/3 rounded-2xl overflow-hidden mb-4">
                <img
                  src={dealOfTheDay?.image || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'}
                  alt="Featured Product"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold shadow-md">
                  HOT DEAL 🔥
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-indigo-200">
                  <span>Electronics · Hi-Res Audio</span>
                  <div className="flex items-center gap-1 text-amber-300">
                    <Star className="w-3.5 h-3.5 fill-amber-300" />
                    <span>4.8 (142 reviews)</span>
                  </div>
                </div>
                <h4 className="text-white font-bold text-base truncate">
                  {dealOfTheDay?.name || 'Sony WH-1000XM5 Wireless Headphones'}
                </h4>
                <div className="flex items-center justify-between pt-2">
                  <div>
                    <span className="text-xs text-slate-400 line-through block">$399.99</span>
                    <span className="text-2xl font-black text-white">$349.99</span>
                  </div>
                  <button
                    onClick={() => {
                      if (dealOfTheDay) {
                        setSelectedProductId(dealOfTheDay.id);
                        setCurrentPage('product-details');
                      }
                    }}
                    className="px-4 py-2 bg-white text-indigo-950 font-bold text-xs rounded-xl hover:bg-indigo-50 transition-colors"
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Popular Categories Grid */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 block mb-1">
              Curated Collections
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Explore Popular Categories
            </h2>
          </div>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setCurrentPage('products');
            }}
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group"
          >
            <span>See all</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.filter(c => c.id !== 'all').map((cat) => {
            const bgMap: Record<string, string> = {
              Electronics: 'from-blue-500/10 to-indigo-500/10 border-blue-200 text-blue-700',
              Fashion: 'from-amber-500/10 to-rose-500/10 border-amber-200 text-amber-700',
              Home: 'from-emerald-500/10 to-teal-500/10 border-emerald-200 text-emerald-700',
              Beauty: 'from-rose-500/10 to-pink-500/10 border-rose-200 text-rose-700',
              Sports: 'from-cyan-500/10 to-blue-500/10 border-cyan-200 text-cyan-700',
              Accessories: 'from-purple-500/10 to-violet-500/10 border-purple-200 text-purple-700'
            };

            return (
              <button
                key={cat.id}
                id={`category-card-${cat.id}`}
                onClick={() => handleCategoryClick(cat.id)}
                className="group p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-400 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col items-center text-center text-slate-800"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${bgMap[cat.id] || 'from-indigo-50 to-slate-50 text-indigo-600'} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <Tag className="w-6 h-6" />
                </div>
                <span className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {cat.name}
                </span>
                <span className="text-xs text-slate-400 mt-0.5">
                  {cat.count} items
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-600 mb-1">
              <Flame className="w-4 h-4 fill-rose-500 text-rose-500" />
              <span>Trending & Highly Rated</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Featured Products
            </h2>
          </div>

          <button
            onClick={() => {
              setSelectedCategory('all');
              setCurrentPage('products');
            }}
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group self-start sm:self-auto"
          >
            <span>View all {products.length} products</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Special Offer Promotional Countdown Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-violet-600 via-indigo-600 to-indigo-800 text-white p-8 sm:p-12 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
            Limited Time Promo
          </span>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Get 10% Extra Discount on Checkout!
          </h3>
          <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
            Use coupon code <code className="bg-white/25 px-2.5 py-1 rounded-md font-mono font-bold text-white tracking-wide">AURA10</code> or <code className="bg-white/25 px-2.5 py-1 rounded-md font-mono font-bold text-white tracking-wide">THANKYOU15</code> during cart checkout to activate immediate savings on all items.
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                setSelectedCategory('all');
                setCurrentPage('products');
              }}
              className="px-6 py-3 bg-white text-indigo-900 font-bold text-sm rounded-xl shadow-lg hover:bg-indigo-50 transition-colors"
            >
              Claim Discount Now
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
