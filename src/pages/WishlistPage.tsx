import React from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Heart, 
  ShoppingCart, 
  Trash2, 
  ArrowRight, 
  ShoppingBag,
  Star,
  Check
} from 'lucide-react';

export const WishlistPage: React.FC = () => {
  const { 
    wishlist, 
    products, 
    toggleWishlist, 
    moveToCartFromWishlist, 
    setCurrentPage, 
    setSelectedProductId,
    currentUser 
  } = useStore();

  const savedProducts = products.filter(p => wishlist.includes(p.id));

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Please Sign In</h2>
        <p className="text-slate-500 text-sm">Sign in to save items to your personal wishlist and access them anywhere.</p>
        <button
          onClick={() => setCurrentPage('login')}
          className="px-6 py-3 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-md"
        >
          Sign In Now
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Heart className="w-7 h-7 text-rose-500 fill-rose-500" />
            My Wishlist ({savedProducts.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Items you have bookmarked for later shopping.
          </p>
        </div>

        <button
          onClick={() => setCurrentPage('products')}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Continue Shopping
        </button>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Your Wishlist is Empty</h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            Click the heart icon on any product in our catalog to save it here for fast checkout whenever you are ready.
          </p>
          <button
            onClick={() => setCurrentPage('products')}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-2"
          >
            Explore Catalog
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {savedProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div className="relative aspect-square bg-slate-100 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />

                <button
                  onClick={() => toggleWishlist(product.id)}
                  className="absolute top-3 right-3 p-2 rounded-xl bg-white/90 text-rose-600 hover:bg-rose-50 shadow-sm transition-colors"
                  title="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">
                    {product.category}
                  </span>
                  <h3
                    onClick={() => {
                      setSelectedProductId(product.id);
                      setCurrentPage('product-details');
                    }}
                    className="font-bold text-slate-900 text-sm hover:text-indigo-600 cursor-pointer transition-colors line-clamp-2"
                  >
                    {product.name}
                  </h3>
                  <div className="flex items-baseline gap-2">
                    <span className="font-extrabold text-slate-900 text-base">
                      ${product.price.toFixed(2)}
                    </span>
                    {product.originalPrice > product.price && (
                      <span className="text-xs text-slate-400 line-through">
                        ${product.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex gap-2">
                  <button
                    onClick={() => moveToCartFromWishlist(product.id)}
                    disabled={product.stock <= 0}
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    Move to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
