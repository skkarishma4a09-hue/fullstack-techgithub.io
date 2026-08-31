import React from 'react';
import { useStore } from '../context/StoreContext';
import { 
  Printer, 
  ArrowLeft, 
  ShoppingBag, 
  CheckCircle2, 
  Download,
  Building2
} from 'lucide-react';

export const InvoicePage: React.FC = () => {
  const { 
    selectedOrderId, 
    orders, 
    setCurrentPage, 
    currentUser 
  } = useStore();

  const order = orders.find(o => o.id === selectedOrderId) || orders[0];

  if (!order) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-slate-800">Invoice not found</h2>
        <button
          onClick={() => setCurrentPage('orders')}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
        >
          Back to Orders
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Action Bar (hidden when printing) */}
      <div className="print:hidden flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <button
          onClick={() => setCurrentPage('orders')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Orders</span>
        </button>

        <button
          id="print-invoice-btn"
          onClick={handlePrint}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-2 transition-colors"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save as PDF</span>
        </button>
      </div>

      {/* Printable Invoice Container */}
      <div 
        id="printable-invoice"
        className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm space-y-8 print:border-none print:shadow-none print:p-0"
      >
        {/* Invoice Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 pb-8 border-b border-slate-200">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-lg">
                AS
              </div>
              <span className="text-2xl font-black text-slate-900 tracking-tight">
                Aura<span className="text-indigo-600">Store</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 max-w-xs pt-1">
              AuraStore E-Commerce Inc. — Official Electronic Sales Tax Receipt
            </p>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400 block">
              Official Tax Invoice
            </span>
            <div className="text-2xl font-extrabold font-mono text-slate-900">
              {order.orderNumber}
            </div>
            <div className="text-xs text-slate-500">
              Date: {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
              Payment Status: {order.paymentStatus}
            </span>
          </div>
        </div>

        {/* Billed To / Shipped To Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
          <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-150">
            <span className="font-bold text-slate-400 uppercase tracking-wider block">
              Seller Information
            </span>
            <h4 className="font-bold text-slate-900 text-sm">AuraStore E-Commerce Inc.</h4>
            <p className="text-slate-600">100 Tech Park Way, Suite 400</p>
            <p className="text-slate-600">support@aurastore.com | +1 (800) 555-0199</p>
            <p className="text-slate-500 font-mono">Tax Registration: AURA-TAX-8921-998</p>
          </div>

          <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-150">
            <span className="font-bold text-slate-400 uppercase tracking-wider block">
              Billed & Shipped To
            </span>
            <h4 className="font-bold text-slate-900 text-sm">{order.customerName}</h4>
            <p className="text-slate-600">{order.address}</p>
            <p className="text-slate-600">{order.city}, {order.state} {order.postalCode}</p>
            <p className="text-slate-600">Email: {order.email} | Phone: {order.phone}</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="space-y-2">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <th className="py-3 px-2">#</th>
                <th className="py-3 px-2">Item Description</th>
                <th className="py-3 px-2 text-center">Qty</th>
                <th className="py-3 px-2 text-right">Unit Price</th>
                <th className="py-3 px-2 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {order.items.map((item, idx) => (
                <tr key={item.id} className="text-slate-700">
                  <td className="py-3.5 px-2 text-slate-400 font-mono">{idx + 1}</td>
                  <td className="py-3.5 px-2 font-semibold text-slate-900">
                    {item.productName}
                  </td>
                  <td className="py-3.5 px-2 text-center font-bold">{item.quantity}</td>
                  <td className="py-3.5 px-2 text-right">${item.price.toFixed(2)}</td>
                  <td className="py-3.5 px-2 text-right font-bold text-slate-900">${item.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Financial Breakdown & Summary */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 pt-6 border-t border-slate-200 text-xs">
          <div className="space-y-2 max-w-xs text-slate-500">
            <span className="font-bold text-slate-900 block">Payment Method:</span>
            <p className="font-medium text-slate-700">{order.paymentMethod}</p>
            <p className="text-[11px] leading-relaxed">
              Thank you for shopping at AuraStore! All items carry our 30-day warranty and quality satisfaction pledge.
            </p>
          </div>

          <div className="w-full sm:w-72 space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-150">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-semibold text-slate-900">${order.subtotal.toFixed(2)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Discount:</span>
                <span>-${order.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Sales Tax (8%):</span>
              <span className="font-semibold text-slate-900">${order.tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping Fee:</span>
              <span className="font-semibold text-slate-900">{order.shipping === 0 ? 'FREE' : `$${order.shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
              <span>Grand Total:</span>
              <span className="text-indigo-600 font-black">${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
