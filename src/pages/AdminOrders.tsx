import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { OrderStatus } from '../types';
import { 
  Package, 
  Search, 
  ArrowLeft, 
  Filter, 
  Printer, 
  Eye, 
  Clock, 
  CheckCircle2, 
  Truck, 
  XCircle,
  DollarSign,
  Calendar,
  MapPin,
  X
} from 'lucide-react';

export const AdminOrders: React.FC = () => {
  const { 
    orders, 
    updateOrderStatus, 
    setCurrentPage, 
    setSelectedOrderId 
  } = useStore();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeOrderModal, setActiveOrderModal] = useState<any | null>(null);

  const filteredOrders = orders.filter(order => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    if (searchTerm.trim() !== '') {
      const q = searchTerm.toLowerCase();
      if (!order.orderNumber.toLowerCase().includes(q) && 
          !order.customerName.toLowerCase().includes(q) &&
          !order.email.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'Pending': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Confirmed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Processing': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'Shipped': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Delivered': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Cancelled': return 'bg-rose-100 text-rose-800 border-rose-200';
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <button
            onClick={() => setCurrentPage('admin-dashboard')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Order Fulfillment Management ({orders.length})
          </h1>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search by Order #, Customer Name, or Email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:border-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-hidden"
          >
            <option value="all">All Statuses ({orders.length})</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[800px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-4 px-6">Order ID</th>
                <th className="py-4 px-4">Date</th>
                <th className="py-4 px-4">Customer</th>
                <th className="py-4 px-4">Items</th>
                <th className="py-4 px-4">Total</th>
                <th className="py-4 px-4">Payment</th>
                <th className="py-4 px-4">Status & Update</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 text-xs">
                    No orders matching the selected filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-6 font-mono font-bold text-slate-900">
                      {order.orderNumber}
                    </td>

                    <td className="py-3.5 px-4 text-slate-600">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{order.customerName}</div>
                      <div className="text-[11px] text-slate-400">{order.email}</div>
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {order.items.reduce((s, i) => s + i.quantity, 0)} items
                    </td>

                    <td className="py-3.5 px-4 font-black text-slate-900">
                      ${order.total.toFixed(2)}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="text-[11px] font-semibold text-slate-600 block">
                        {order.paymentMethod}
                      </span>
                      <span className="text-[10px] text-emerald-600 font-bold">
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-bold border focus:outline-hidden ${getStatusColor(order.status)}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td className="py-3.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedOrderId(order.id);
                            setCurrentPage('invoice');
                          }}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-[11px] flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" />
                          Invoice
                        </button>
                        <button
                          onClick={() => setActiveOrderModal(order)}
                          className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-[11px] flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Modal */}
      {activeOrderModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-150">
              <div>
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider block">Admin Order Review</span>
                <h3 className="text-xl font-extrabold text-slate-900 font-mono">{activeOrderModal.orderNumber}</h3>
              </div>
              <button onClick={() => setActiveOrderModal(null)} className="text-slate-400 hover:text-slate-700 p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-2xl space-y-1">
                <span className="font-semibold text-slate-500">Customer Info:</span>
                <p className="font-bold text-slate-900">{activeOrderModal.customerName}</p>
                <p className="text-slate-600">{activeOrderModal.email}</p>
                <p className="text-slate-600">{activeOrderModal.phone}</p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl space-y-1">
                <span className="font-semibold text-slate-500">Shipping Address:</span>
                <p className="text-slate-800">{activeOrderModal.address}</p>
                <p className="text-slate-800">{activeOrderModal.city}, {activeOrderModal.state} {activeOrderModal.postalCode}</p>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-2">
              <h4 className="font-bold text-xs text-slate-900 uppercase">Purchased Items</h4>
              <div className="divide-y divide-slate-150 border border-slate-200 rounded-2xl overflow-hidden text-xs">
                {activeOrderModal.items.map((i: any) => (
                  <div key={i.id} className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={i.productImage} alt={i.productName} className="w-10 h-10 rounded-lg object-cover" />
                      <div>
                        <span className="font-bold text-slate-900 block">{i.productName}</span>
                        <span className="text-slate-400">Qty {i.quantity} × ${i.price.toFixed(2)}</span>
                      </div>
                    </div>
                    <span className="font-bold text-slate-900">${i.subtotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-150">
              <button
                onClick={() => {
                  setSelectedOrderId(activeOrderModal.id);
                  setCurrentPage('invoice');
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
              >
                Open Full Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
