import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Order, OrderStatus } from '../types';
import { 
  Package, 
  Clock, 
  CheckCircle2, 
  Truck, 
  XCircle, 
  Printer, 
  Eye, 
  Calendar, 
  CreditCard, 
  ShoppingBag,
  ArrowRight,
  ChevronRight
} from 'lucide-react';

export const OrdersPage: React.FC = () => {
  const { 
    userOrders, 
    setCurrentPage, 
    setSelectedOrderId, 
    currentUser 
  } = useStore();

  const [activeModalOrder, setActiveModalOrder] = useState<Order | null>(null);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Pending':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 flex items-center gap-1"><Clock className="w-3 h-3" /> Pending</span>;
      case 'Confirmed':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Confirmed</span>;
      case 'Processing':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 flex items-center gap-1"><Clock className="w-3 h-3" /> Processing</span>;
      case 'Shipped':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 flex items-center gap-1"><Truck className="w-3 h-3" /> Shipped</span>;
      case 'Delivered':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Delivered</span>;
      case 'Cancelled':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 flex items-center gap-1"><XCircle className="w-3 h-3" /> Cancelled</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">{status}</span>;
    }
  };

  const handlePrintInvoice = (order: Order) => {
    setSelectedOrderId(order.id);
    setCurrentPage('invoice');
  };

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Please Sign In</h2>
        <p className="text-slate-500 text-sm">You must be logged in to view your order history.</p>
        <button
          onClick={() => setCurrentPage('login')}
          className="px-6 py-3 bg-indigo-600 text-white font-bold text-xs rounded-xl"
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
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Order History
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track deliveries, view past purchases, and download official tax invoices.
          </p>
        </div>

        <button
          onClick={() => setCurrentPage('products')}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Shop More Products
        </button>
      </div>

      {userOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No Orders Found Yet</h3>
          <p className="text-slate-500 text-xs leading-relaxed">
            You haven't placed any orders with this account yet. Browse our store catalog and discover items you love.
          </p>
          <button
            onClick={() => setCurrentPage('products')}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors inline-flex items-center gap-2"
          >
            Start Shopping
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {userOrders.map((order) => (
            <div
              key={order.id}
              id={`order-card-${order.id}`}
              className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-md transition-shadow overflow-hidden"
            >
              {/* Order Card Top Bar */}
              <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <span className="text-slate-400 block font-medium">Order Number</span>
                    <span className="font-mono font-bold text-slate-900">{order.orderNumber}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 block font-medium">Date Placed</span>
                    <span className="font-semibold text-slate-700">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 block font-medium">Total Amount</span>
                    <span className="font-extrabold text-indigo-600">${order.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(order.status)}

                  <button
                    onClick={() => handlePrintInvoice(order)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-white text-slate-700 font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5 text-slate-400" />
                    Invoice
                  </button>

                  <button
                    onClick={() => setActiveModalOrder(order)}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Details
                  </button>
                </div>
              </div>

              {/* Items Preview */}
              <div className="p-6 divide-y divide-slate-100">
                {order.items.map((item) => (
                  <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
                      />
                      <div>
                        <h4 className="font-bold text-xs text-slate-900">{item.productName}</h4>
                        <span className="text-[11px] text-slate-500">
                          Quantity: {item.quantity} × ${item.price.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="font-bold text-xs text-slate-900">
                      ${item.subtotal.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Details Modal */}
      {activeModalOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-150">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">
                  Order Details
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 font-mono">
                  {activeModalOrder.orderNumber}
                </h3>
              </div>

              <button
                onClick={() => setActiveModalOrder(null)}
                className="text-slate-400 hover:text-slate-800 p-2 rounded-xl"
              >
                ✕
              </button>
            </div>

            {/* Status and Summary Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500">Status</span>
                <div>{getStatusBadge(activeModalOrder.status)}</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500">Payment</span>
                <div className="font-bold text-slate-900">{activeModalOrder.paymentMethod}</div>
              </div>
              <div className="col-span-2 p-3 bg-slate-50 rounded-xl space-y-1">
                <span className="text-slate-500">Delivery Address</span>
                <div className="font-bold text-slate-900">{activeModalOrder.customerName}</div>
                <div className="text-slate-600">{activeModalOrder.address}, {activeModalOrder.city}, {activeModalOrder.state} {activeModalOrder.postalCode}</div>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-3">
              <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider">Purchased Items</h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {activeModalOrder.items.map((item) => (
                  <div key={item.id} className="p-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <img src={item.productImage} alt={item.productName} className="w-10 h-10 rounded-lg object-cover" />
                      <div>
                        <span className="font-bold text-slate-900 block">{item.productName}</span>
                        <span className="text-slate-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</span>
                      </div>
                    </div>
                    <span className="font-bold text-slate-900">${item.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financials */}
            <div className="space-y-1.5 text-xs border-t border-slate-150 pt-3">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>${activeModalOrder.subtotal.toFixed(2)}</span>
              </div>
              {activeModalOrder.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Promo Discount</span>
                  <span>-${activeModalOrder.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Sales Tax (8%)</span>
                <span>${activeModalOrder.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Shipping</span>
                <span>{activeModalOrder.shipping === 0 ? 'FREE' : `$${activeModalOrder.shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-slate-900 pt-2 border-t border-slate-200">
                <span>Grand Total</span>
                <span className="text-indigo-600">${activeModalOrder.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  handlePrintInvoice(activeModalOrder);
                  setActiveModalOrder(null);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                View & Print Tax Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
