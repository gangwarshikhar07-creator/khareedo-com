import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Package } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { formatCurrency, formatDate } from '../utils/format';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadge';
import { SmartImage } from '../components/common/SmartImage';

const STATUS_TABS = ['All', 'Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState('All');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/orders/my-orders', {
        params: { status: statusFilter },
      });
      setOrders(data.orders || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Track deliveries, view invoices, and manage cancellations
        </p>
      </div>

      {/* Status filter pills */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUS_TABS.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              statusFilter === status
                ? 'bg-brand-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your orders..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadOrders} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title={statusFilter === 'All' ? 'No orders yet' : `No ${statusFilter.toLowerCase()} orders`}
          description="When you place an order, it will appear here with real-time tracking updates."
          actionLabel="Start Shopping"
          actionTo="/products"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/orders/${order._id}`}
              className="card-surface block p-5 transition hover:border-brand-200 hover:shadow-hover"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Order #
                    </p>
                    <p className="text-sm font-extrabold text-slate-900">{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Placed On
                    </p>
                    <p className="text-sm font-semibold text-slate-700">{formatDate(order.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Total
                    </p>
                    <p className="text-sm font-extrabold text-slate-900">
                      {formatCurrency(order.pricing?.totalAmount)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <OrderStatusBadge status={order.orderStatus} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {order.items.slice(0, 4).map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 rounded-xl bg-slate-50 pr-3">
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div className="max-w-[160px]">
                      <p className="truncate text-xs font-bold text-slate-800">{item.name}</p>
                      <p className="text-[11px] text-slate-500">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
                {order.items.length > 4 && (
                  <span className="text-xs font-bold text-slate-500">
                    +{order.items.length - 4} more item(s)
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
