import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  IndianRupee,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api, { getErrorMessage } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/format';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorState } from '../../components/common/ErrorState';
import { OrderStatusBadge } from '../../components/common/StatusBadge';

export function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/stats');
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) return <LoadingSpinner fullPage label="Loading analytics..." />;
  if (error || !data) return <ErrorState message={error} onRetry={loadStats} />;

  const { stats, revenueChart, orderStatusChart, lowStockProducts, recentOrders } = data;

  const kpis = [
    {
      label: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      sub: `Avg order: ${formatCurrency(stats.avgOrderValue)}`,
      icon: IndianRupee,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      sub: 'Across all statuses',
      icon: ShoppingBag,
      tone: 'bg-brand-50 text-brand-700',
    },
    {
      label: 'Customers',
      value: stats.totalUsers,
      sub: `${stats.totalCategories} categories`,
      icon: Users,
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Low-Stock Alerts',
      value: stats.lowStockCount,
      sub: `${stats.totalProducts} total products`,
      icon: AlertTriangle,
      tone: stats.lowStockCount > 0 ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, sub, icon: Icon, tone }) => (
          <div key={label} className="card-surface p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
                <p className="mt-2 text-2xl font-extrabold text-slate-900">{value}</p>
                <p className="mt-1 text-xs text-slate-500">{sub}</p>
              </div>
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 xl:grid-cols-12">
        <section className="card-surface p-5 xl:col-span-7">
          <div className="mb-4">
            <h2 className="text-base font-extrabold text-slate-900">Revenue Trend</h2>
            <p className="text-xs text-slate-500">Monthly completed & active order revenue (INR)</p>
          </div>
          <div className="h-72 w-full">
            {revenueChart.length === 0 ? (
              <p className="flex h-full items-center justify-center text-sm text-slate-400">
                No revenue data yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueChart} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4338ca" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#4338ca" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip
                    formatter={(val) => [formatCurrency(val), 'Revenue']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#4338ca"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#revGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="card-surface p-5 xl:col-span-5">
          <div className="mb-4">
            <h2 className="text-base font-extrabold text-slate-900">Orders by Status</h2>
            <p className="text-xs text-slate-500">Live distribution across lifecycle stages</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderStatusChart} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                <Bar dataKey="count" fill="#f97316" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Tables row */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent orders */}
        <section className="card-surface overflow-hidden xl:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-extrabold text-slate-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-bold text-brand-600 hover:underline">
              Manage all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-bold text-slate-900">{order.orderNumber}</td>
                    <td className="px-5 py-3 text-slate-600">{order.user?.name || '—'}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{formatDate(order.createdAt)}</td>
                    <td className="px-5 py-3 font-bold text-slate-900">
                      {formatCurrency(order.pricing?.totalAmount)}
                    </td>
                    <td className="px-5 py-3">
                      <OrderStatusBadge status={order.orderStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Low stock alerts */}
        <section className="card-surface overflow-hidden xl:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-500" /> Low-Stock Alerts
            </h2>
            <Link to="/admin/inventory" className="text-xs font-bold text-brand-600 hover:underline">
              Restock
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">All products are well stocked!</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {lowStockProducts.map((item) => (
                <li key={item._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.category?.name} • SKU {item.sku}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                      item.stock === 0
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    <Package className="mr-1 inline h-3 w-3" />
                    {item.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
