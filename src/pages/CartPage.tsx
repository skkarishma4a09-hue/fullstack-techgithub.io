import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  ArrowRight, 
  ArrowLeft, 
  Tag, 
  ShieldCheck, 
  Truck,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const CartPage: React.FC = () => {
  const { 
    cart, 
    updateCartQuantity, 
    removeFromCart, 
    clearCart, 
    cartSubtotal, 
    cartTax, 
    cartShipping, 
    cartDiscount, 
    cartTotal,
    promoCode,
    setPromoCode,
    applyPromoCode,
    promoDiscountPercent,
    setCurrentPage,
    currentUser,
    setSelectedProductId
  } = useStore();

  const [inputCoupon, setInputCoupon] = useState(promoCode);
  const freeShippingThreshold = 100;
  const progressToFreeShipping = Math.min(100, (cartSubtotal / freeShippingThreshold) * 100);
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon.trim()) return;
    applyPromoCode(inputCoupon);
  };

  const handleCheckoutClick = () => {
    if (!currentUser) {
      setCurrentPage('login');
    } else {
      setCurrentPage('checkout');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 px-4 space-y-6">
        <div className="w-24 h-24 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 mx-auto shadow-inner">
          <ShoppingBag className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Your Shopping Cart is Empty
          </h2>
          <p className="text-slate-500 text-sm max-w-md mx-auto">
            Looks like you haven't added anything to your cart yet. Explore our top trending products and exclusive deals.
          </p>
        </div>
        <div>
          <button
            id="cart-start-shopping-btn"
            onClick={() => setCurrentPage('products')}
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-600/20 inline-flex items-center gap-2 transition-all"
          >
            <span>Explore Products</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Shopping Cart ({cart.reduce((sum, i) => sum + i.quantity, 0)} items)
          </h1>
          <p className="text-xs text-slate-500 mt-1">Review your selected items before proceeding to secure checkout</p>
        </div>

        <button
          onClick={clearCart}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Cart
        </button>
      </div>

      {/* Free Shipping Progress Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-slate-700">
            <Truck className="w-4 h-4 text-indigo-600" />
            {amountNeededForFreeShipping === 0 ? (
              <span className="text-emerald-600 font-bold">🎉 Congratulations! You unlocked FREE Express Shipping!</span>
            ) : (
              <span>Add <strong className="text-indigo-600 font-bold">${amountNeededForFreeShipping.toFixed(2)}</strong> more to get Free Shipping</span>
            )}
          </span>
          <span className="text-slate-400">{Math.round(progressToFreeShipping)}%</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              amountNeededForFreeShipping === 0 ? 'bg-emerald-500' : 'bg-indigo-600'
            }`}
            style={{ width: `${progressToFreeShipping}%` }}
          />
        </div>
      </div>

      {/* Cart Grid: Items Table vs Summary Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Items List */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-xs divide-y divide-slate-150 overflow-hidden">
          {cart.map((item) => {
            const isOutOfStock = item.product.stock <= 0;
            return (
              <div
                key={item.id}
                id={`cart-item-${item.productId}`}
                className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div
                    onClick={() => {
                      setSelectedProductId(item.productId);
                      setCurrentPage('product-details');
                    }}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-100 overflow-hidden shrink-0 cursor-pointer border border-slate-200"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </div>

                  <div className="space-y-1 flex-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                      {item.product.category}
                    </span>
                    <h3
                      onClick={() => {
                        setSelectedProductId(item.productId);
                        setCurrentPage('product-details');
                      }}
                      className="font-bold text-slate-900 text-sm hover:text-indigo-600 cursor-pointer transition-colors line-clamp-2"
                    >
                      {item.product.name}
                    </h3>
                    <div className="text-xs text-slate-500">
                      Unit Price: <span className="font-semibold text-slate-800">${item.product.price.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Quantity Controls & Line Total */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  {/* Quantity */}
                  <div className="flex items-center border border-slate-300 rounded-xl bg-white shadow-2xs">
                    <button
                      onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-l-xl transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center font-bold text-xs text-slate-900">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stock}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-r-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Line Total */}
                  <div className="text-right min-w-[80px]">
                    <div className="font-extrabold text-slate-900 text-base">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </div>
                    {item.quantity > 1 && (
                      <span className="text-[10px] text-slate-400 block">
                        ${item.product.price.toFixed(2)} ea
                      </span>
                    )}
                  </div>

                  {/* Remove Item */}
                  <button
                    onClick={() => removeFromCart(item.productId)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="p-4 bg-slate-50 flex items-center justify-between">
            <button
              onClick={() => setCurrentPage('products')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Continue Shopping
            </button>
          </div>
        </div>

        {/* Order Summary Box */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
            <h3 className="text-lg font-bold text-slate-900 pb-3 border-b border-slate-150">
              Order Summary
            </h3>

            {/* Promo Code Form */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider block">
                Have a Promo Code?
              </label>
              <div className="flex gap-2">
                <input
                  id="promo-code-input"
                  type="text"
                  placeholder="e.g. AURA10 or THANKYOU15"
                  value={inputCoupon}
                  onChange={(e) => setInputCoupon(e.target.value)}
                  className="flex-1 uppercase font-mono px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:normal-case placeholder:font-sans focus:outline-hidden focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Apply
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Hint: Use <span className="font-mono font-bold text-indigo-600">AURA10</span> (10% off) or <span className="font-mono font-bold text-indigo-600">THANKYOU15</span> (15% off)
              </p>
            </form>

            {/* Price Calculations */}
            <div className="space-y-3 pt-3 border-t border-slate-150 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">${cartSubtotal.toFixed(2)}</span>
              </div>

              {promoDiscountPercent > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount ({promoDiscountPercent}%)</span>
                  <span>-${cartDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span>Estimated Sales Tax (8%)</span>
                <span className="font-semibold text-slate-900">${cartTax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Shipping & Delivery</span>
                {cartShipping === 0 ? (
                  <span className="text-emerald-600 font-bold uppercase tracking-wider">Free</span>
                ) : (
                  <span className="font-semibold text-slate-900">${cartShipping.toFixed(2)}</span>
                )}
              </div>

              <div className="flex justify-between text-base font-extrabold text-slate-900 pt-3 border-t border-slate-200">
                <span>Grand Total</span>
                <span className="text-xl text-indigo-600 font-black">${cartTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Checkout Action */}
            <button
              id="proceed-to-checkout-btn"
              onClick={handleCheckoutClick}
              className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {!currentUser && (
              <p className="text-[11px] text-center text-slate-400">
                You will be asked to sign in or register to complete your order.
              </p>
            )}

            {/* Security Guarantee */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-slate-400 text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Safe & Secure 256-Bit SSL Encrypted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
