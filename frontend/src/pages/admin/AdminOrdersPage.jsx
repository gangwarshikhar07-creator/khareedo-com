import { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate } from '../../utils/format';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { OrderStatusBadge, PaymentStatusBadge } from '../../components/common/StatusBadge';

const ALLOWED_NEXT = {
  Pending: ['Pending', 'Confirmed', 'Cancelled'],
  Confirmed: ['Confirmed', 'Shipped', 'Cancelled'],
  Shipped: ['Shipped', 'Delivered'],
  Delivered: ['Delivered'],
  Cancelled: ['Cancelled'],
};

export function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/orders', {
        params: { status: statusFilter, search },
      });
      setOrders(data.orders || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function handleStatusChange(orderId, nextStatus) {
    try {
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, { status: nextStatus });
      showToast(data.message);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-slate-900">Order Management</h2>
        <p className="text-xs text-slate-500">
          Review customer orders and update fulfillment status (valid transitions enforced on server)
        </p>
      </div>

      <div className="card-surface flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, city..."
            className="input-field pl-9 py-2"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                statusFilter === status
                  ? 'bg-brand-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading orders..." />
        ) : orders.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">No orders match this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Order #</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Method / Payment</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((order) => {
                  const options = ALLOWED_NEXT[order.orderStatus] || [order.orderStatus];
                  return (
                    <tr key={order._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-bold text-slate-900">
                        {order.orderNumber}
                        <p className="text-[11px] font-normal text-slate-500">
                          {order.items?.length} item(s)
                        </p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900">{order.user?.name || order.shippingAddress?.fullName}</p>
                        <p className="text-xs text-slate-500">{order.shippingAddress?.city}</p>
                      </td>
                      <td className="px-5 py-3 text-xs text-slate-500">{formatDate(order.createdAt)}</td>
                      <td className="px-5 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <span className="text-[11px] font-bold text-slate-600">
                            {order.paymentMethod === 'UPI_QR' ? 'UPI QR' : order.paymentMethod}
                          </span>
                          <PaymentStatusBadge status={order.paymentStatus} />
                          {order.upiTransactionId && (
                            <span className="font-mono text-[10px] font-bold text-brand-700">
                              UTR: {order.upiTransactionId}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3 font-extrabold text-slate-900">
                        {formatCurrency(order.pricing?.totalAmount)}
                      </td>
                      <td className="px-5 py-3">
                        <OrderStatusBadge status={order.orderStatus} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <select
                          value={order.orderStatus}
                          disabled={options.length <= 1}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          className="input-field w-auto py-1.5 text-xs font-semibold disabled:opacity-60"
                        >
                          {options.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
