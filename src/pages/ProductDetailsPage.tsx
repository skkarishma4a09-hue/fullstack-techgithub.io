import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { 
  Star, 
  ShoppingCart, 
  Heart, 
  ArrowLeft, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Check, 
  Plus, 
  Minus, 
  MessageSquare,
  Sparkles,
  Share2
} from 'lucide-react';

export const ProductDetailsPage: React.FC = () => {
  const { 
    selectedProductId, 
    products, 
    setCurrentPage, 
    addToCart, 
    toggleWishlist, 
    isInWishlist,
    currentUser,
    addReview,
    addFlash
  } = useStore();

  const product = products.find(p => p.id === selectedProductId) || products[0];
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews'>('desc');
  
  // Review form state
  const [userRating, setUserRating] = useState<number>(5);
  const [userComment, setUserComment] = useState<string>('');

  if (!product) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-slate-800">Product not found</h2>
        <button
          onClick={() => setCurrentPage('products')}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm"
        >
          Back to Products
        </button>
      </div>
    );
  }

  const isSaved = isInWishlist(product.id);
  const discountPercent = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const relatedProducts = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      addFlash('Please login to leave a review.', 'warning');
      setCurrentPage('login');
      return;
    }
    if (!userComment.trim()) {
      addFlash('Please write a review comment.', 'error');
      return;
    }
    addReview(product.id, userRating, userComment);
    setUserComment('');
    setUserRating(5);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      addFlash('Product link copied to clipboard!', 'info');
    }
  };

  return (
    <div className="space-y-12">
      {/* Back Button */}
      <div>
        <button
          id="back-to-products-btn"
          onClick={() => setCurrentPage('products')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </button>
      </div>

      {/* Main Product Showcase Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Product Image Showcase */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-2xl bg-slate-100 overflow-hidden border border-slate-150">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {discountPercent > 0 && (
              <span className="absolute top-4 left-4 bg-rose-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow-md">
                SAVE {discountPercent}%
              </span>
            )}
          </div>
        </div>

        {/* Right: Product Details & Purchase Form */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Category & Action Badges */}
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-lg uppercase tracking-wider">
                {product.category}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleShare}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
                  title="Share product link"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-2 rounded-xl border transition-all ${
                    isSaved 
                      ? 'bg-rose-50 border-rose-300 text-rose-600' 
                      : 'border-slate-200 text-slate-400 hover:text-rose-500 hover:bg-slate-50'
                  }`}
                  title={isSaved ? 'Saved in Wishlist' : 'Add to Wishlist'}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500' : ''}`} />
                </button>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {product.name}
            </h1>

            {/* Rating and Reviews Counter */}
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-bold text-slate-800">{product.rating}</span>
              </div>
              <button
                onClick={() => setActiveTab('reviews')}
                className="text-slate-500 hover:text-indigo-600 underline font-medium"
              >
                {product.numReviews} verified customer reviews
              </button>
              <span className="text-slate-300">|</span>
              <span className="text-slate-500 font-mono">SKU: {product.id.toUpperCase()}</span>
            </div>

            {/* Price Box */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 flex items-center justify-between">
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-black text-slate-900">
                    ${product.price.toFixed(2)}
                  </span>
                  {product.originalPrice > product.price && (
                    <span className="text-base text-slate-400 line-through">
                      ${product.originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>
                {product.originalPrice > product.price && (
                  <span className="text-xs font-semibold text-emerald-600">
                    You save ${(product.originalPrice - product.price).toFixed(2)} today
                  </span>
                )}
              </div>

              {/* Stock Status Badge */}
              <div>
                {product.stock > 10 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold">
                    <Check className="w-3.5 h-3.5" />
                    In Stock ({product.stock} units)
                  </span>
                ) : product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold animate-pulse">
                    Low Stock: {product.stock} remaining
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-100 text-rose-800 text-xs font-bold">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            {/* Short Description */}
            <p className="text-slate-600 text-sm leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Add to Cart Actions */}
          <div className="space-y-4 pt-4 border-t border-slate-150">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              {/* Quantity Selector */}
              <div className="flex items-center border border-slate-300 rounded-xl p-1 bg-white shadow-2xs w-full sm:w-auto justify-between">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || product.stock <= 0}
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-bold text-slate-800 text-sm">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock || product.stock <= 0}
                  className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add To Cart CTA */}
              <button
                id="details-add-to-cart-btn"
                onClick={() => addToCart(product.id, quantity)}
                disabled={product.stock <= 0}
                className="w-full flex-1 py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{product.stock <= 0 ? 'Out of Stock' : `Add ${quantity} to Cart — $${(product.price * quantity).toFixed(2)}`}</span>
              </button>
            </div>

            {/* Value Highlights */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-center">
              <div className="p-2.5 rounded-xl bg-slate-50 text-slate-700 space-y-1">
                <Truck className="w-4 h-4 mx-auto text-indigo-600" />
                <span className="text-[11px] font-semibold block">Free Shipping</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 text-slate-700 space-y-1">
                <RotateCcw className="w-4 h-4 mx-auto text-emerald-600" />
                <span className="text-[11px] font-semibold block">30-Day Returns</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 text-slate-700 space-y-1">
                <ShieldCheck className="w-4 h-4 mx-auto text-cyan-600" />
                <span className="text-[11px] font-semibold block">2-Year Warranty</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Specifications, Description & Reviews */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="flex border-b border-slate-200 bg-slate-50/70">
          <button
            onClick={() => setActiveTab('desc')}
            className={`px-6 py-4 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${
              activeTab === 'desc'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Product Overview
          </button>
          <button
            onClick={() => setActiveTab('specs')}
            className={`px-6 py-4 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 ${
              activeTab === 'specs'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Specifications & Shipping
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-6 py-4 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'reviews'
                ? 'border-indigo-600 text-indigo-600 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <span>Verified Reviews</span>
            <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full text-[10px]">
              {product.reviews?.length || 0}
            </span>
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {activeTab === 'desc' && (
            <div className="prose max-w-none text-slate-600 text-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Crafted with precision & high performance standards</h3>
              <p className="leading-relaxed">{product.description}</p>
              <p className="leading-relaxed">
                Whether for daily professional use or weekend activities, this item has been thoroughly tested for quality assurance, longevity, and exceptional customer satisfaction.
              </p>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Item Specifications</h4>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  <div className="flex justify-between p-3 bg-slate-50">
                    <span className="text-slate-500">Category</span>
                    <span className="font-medium text-slate-800">{product.category}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-white">
                    <span className="text-slate-500">Inventory Status</span>
                    <span className="font-medium text-slate-800">{product.stock} units in warehouse</span>
                  </div>
                  <div className="flex justify-between p-3 bg-slate-50">
                    <span className="text-slate-500">Authenticity</span>
                    <span className="font-medium text-emerald-600">100% Genuine Guaranteed</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Delivery & Handling</h4>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-600">
                  <p>• Ships same business day if ordered before 3:00 PM EST.</p>
                  <p>• Standard Express delivery time is 2-4 business days.</p>
                  <p>• Secure protective packaging with sealed verification tags.</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-8">
              {/* Existing Reviews List */}
              <div className="space-y-4">
                <h4 className="font-bold text-slate-900 text-sm">Customer Feedback</h4>
                {(!product.reviews || product.reviews.length === 0) ? (
                  <p className="text-sm text-slate-400 italic">No customer reviews yet. Be the first to share your thoughts!</p>
                ) : (
                  <div className="space-y-3">
                    {product.reviews.map((rev) => (
                      <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-slate-900">{rev.userName}</span>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-slate-600">{rev.comment}</p>
                        <span className="text-[10px] text-slate-400 block">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit a Review Form */}
              <form onSubmit={handleReviewSubmit} className="pt-6 border-t border-slate-200 space-y-4 max-w-xl">
                <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-indigo-600" />
                  Leave a Product Review
                </h4>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Rating (1 to 5 Stars)</label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setUserRating(star)}
                        className="p-1 text-slate-300 hover:text-amber-400 transition-colors"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= userRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-slate-700 ml-2">{userRating} / 5</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Your Feedback</label>
                  <textarea
                    rows={3}
                    placeholder="Describe your experience with this item..."
                    value={userComment}
                    onChange={(e) => setUserComment(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                >
                  Submit Review
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-6">
          <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Related Items You May Like
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
