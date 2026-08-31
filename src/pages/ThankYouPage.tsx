import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  CheckCircle2, 
  Printer, 
  Package, 
  ShoppingBag, 
  Truck, 
  Calendar, 
  CreditCard, 
  MapPin, 
  Copy, 
  Check, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Server,
  Gift,
  Clock
} from 'lucide-react';

export const ThankYouPage: React.FC = () => {
  const { 
    lastCreatedOrder, 
    setCurrentPage, 
    setSelectedOrderId, 
    orders, 
    thankYouSummary,
    fetchThankYouDetails,
    addFlash,
    backendConnected
  } = useStore();

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedOrderNum, setCopiedOrderNum] = useState(false);

  const order = lastCreatedOrder || orders[0];

  useEffect(() => {
    if (order && !thankYouSummary) {
      fetchThankYouDetails(order.orderNumber);
    }
  }, [order, thankYouSummary]);

  if (!order) {
    return (
      <div className="text-center py-20 space-y-4">
        <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
          <Package className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">No active order found</h2>
        <p className="text-slate-500 text-sm">You haven't placed an order in this session yet.</p>
        <button
          onClick={() => setCurrentPage('home')}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors"
        >
          Return Home
        </button>
      </div>
    );
  }

  const handlePrintInvoice = () => {
    setSelectedOrderId(order.id);
    setCurrentPage('invoice');
  };

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(order.orderNumber);
    setCopiedOrderNum(true);
    addFlash('Order reference copied to clipboard!', 'info');
    setTimeout(() => setCopiedOrderNum(false), 2000);
  };

  const handleCopyPromo = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    addFlash(`Reward code "${code}" copied! Use it on your next purchase.`, 'success');
    setTimeout(() => setCopiedCode(false), 2500);
  };

  // Estimated delivery date calculation
  const estDeliveryDate = thankYouSummary?.estimatedDeliveryDate || (() => {
    const d = new Date(order.createdAt);
    d.setDate(d.getDate() + 4);
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  })();

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-6">
      {/* Top Banner Celebration */}
      <div className="text-center space-y-4">
        <div className="relative inline-block">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20 ring-8 ring-emerald-50 animate-bounce duration-1000">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
          </span>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            <span>Order Successfully Confirmed & Synced</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Thank You for Your Order!
          </h1>
          <p className="text-slate-600 text-sm max-w-md mx-auto">
            We’ve received your order and sent a confirmation receipt to{' '}
            <span className="font-semibold text-slate-900">{order.email || 'your email'}</span>.
          </p>
        </div>

        {/* Backend Connected Sync Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 text-slate-200 text-xs font-mono shadow-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Backend Connected: /api/orders (Status 201 Created)</span>
        </div>
      </div>

      {/* Interactive 4-Step Order Journey Tracker */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Truck className="w-4 h-4 text-indigo-600" />
            Delivery Timeline & Tracking
          </h3>
          <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Est. Arrival: {estDeliveryDate}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1 text-center">
            <div className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto text-xs font-bold shadow-xs">
              ✓
            </div>
            <span className="text-xs font-bold text-emerald-900 block">1. Confirmed</span>
            <span className="text-[10px] text-emerald-700">Payment Verified</span>
          </div>

          <div className="p-3 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-1 text-center">
            <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center mx-auto text-xs font-bold shadow-xs animate-pulse">
              2
            </div>
            <span className="text-xs font-bold text-indigo-900 block">2. Processing</span>
            <span className="text-[10px] text-indigo-700">Warehouse Pick</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-150 space-y-1 text-center opacity-70">
            <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center mx-auto text-xs font-bold">
              3
            </div>
            <span className="text-xs font-bold text-slate-700 block">3. In Transit</span>
            <span className="text-[10px] text-slate-500">Express Courier</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-150 space-y-1 text-center opacity-70">
            <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center mx-auto text-xs font-bold">
              4
            </div>
            <span className="text-xs font-bold text-slate-700 block">4. Delivered</span>
            <span className="text-[10px] text-slate-500">Doorstep Drop</span>
          </div>
        </div>
      </div>

      {/* Thank You Exclusive Reward / Coupon Card */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-10 pointer-events-none">
          <Gift className="w-48 h-48" />
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-bold border border-amber-400/30">
              <Gift className="w-3.5 h-3.5" />
              <span>Customer Appreciation Gift</span>
            </div>
            <h3 className="text-lg font-extrabold tracking-tight">
              Enjoy 15% Off Your Next Purchase!
            </h3>
            <p className="text-xs text-slate-300 max-w-sm">
              Use this thank-you discount code at checkout on your next order.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20">
            <span className="font-mono font-black text-amber-300 px-3 py-1 tracking-wider text-sm">
              THANKYOU15
            </span>
            <button
              onClick={() => handleCopyPromo('THANKYOU15')}
              className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1 transition-colors shadow-xs"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Order Summary & Receipt Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-150">
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">
              Order Reference Number
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xl font-mono font-extrabold text-slate-900">
                {order.orderNumber}
              </span>
              <button
                onClick={handleCopyOrderNumber}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 transition-colors"
                title="Copy order number"
              >
                {copiedOrderNum ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
              Status: {order.status}
            </span>
            <button
              id="thankyou-print-invoice-btn"
              onClick={handlePrintInvoice}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" />
              Print Official Invoice
            </button>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-150 space-y-1">
            <span className="font-semibold text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              Order Date
            </span>
            <p className="font-bold text-slate-900">
              {new Date(order.createdAt).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
              })}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-150 space-y-1">
            <span className="font-semibold text-slate-500 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
              Payment Method
            </span>
            <p className="font-bold text-slate-900">
              {order.paymentMethod} · <span className="text-emerald-600 font-semibold">{order.paymentStatus}</span>
            </p>
          </div>

          <div className="sm:col-span-2 p-4 rounded-2xl bg-slate-50 border border-slate-150 space-y-1">
            <span className="font-semibold text-slate-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-indigo-600" />
              Delivery Destination
            </span>
            <p className="font-bold text-slate-900">
              {order.customerName} ({order.phone || 'Phone verified'})
            </p>
            <p className="text-slate-600">
              {order.address}, {order.city}, {order.state} {order.postalCode}
            </p>
          </div>
        </div>

        {/* Ordered Items List */}
        <div className="space-y-3 pt-2">
          <h4 className="font-bold text-slate-900 text-sm">Ordered Items ({order.items.length})</h4>
          <div className="divide-y divide-slate-150 border border-slate-150 rounded-2xl overflow-hidden">
            {order.items.map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4 bg-white hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                  />
                  <div>
                    <h5 className="font-bold text-xs text-slate-900 line-clamp-1">{item.productName}</h5>
                    <span className="text-[11px] text-slate-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</span>
                  </div>
                </div>
                <div className="font-extrabold text-xs text-slate-900">
                  ${item.subtotal.toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="pt-4 border-t border-slate-150 space-y-2 text-xs">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span>Promo Discount Applied</span>
              <span>-${order.discount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <span>Sales Tax (8%)</span>
            <span>${order.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Shipping</span>
            <span>{order.shipping === 0 ? 'FREE Express Delivery' : `$${order.shipping.toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
            <span>Grand Total Paid</span>
            <span className="text-xl text-indigo-600 font-black">${order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Action Navigation Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          id="thankyou-continue-btn"
          onClick={() => setCurrentPage('products')}
          className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition-colors"
        >
          <ShoppingBag className="w-4 h-4" />
          Continue Shopping
        </button>

        <button
          id="thankyou-view-orders-btn"
          onClick={() => setCurrentPage('orders')}
          className="px-6 py-3.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-colors"
        >
          <Package className="w-4 h-4" />
          Track in My Orders
        </button>

        <button
          onClick={() => setCurrentPage('home')}
          className="px-6 py-3.5 text-slate-600 hover:text-slate-900 text-xs font-semibold transition-colors"
        >
          Return to Home
        </button>
      </div>
    </div>
  );
};
