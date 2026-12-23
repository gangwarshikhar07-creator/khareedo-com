import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Package } from 'lucide-react';
import api from '../services/api';
import { formatCurrency } from '../utils/format';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadge';

export function PaymentSuccessPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/orders/${orderId}`)
      .then(({ data }) => setOrder(data.order))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <LoadingSpinner fullPage label="Loading order confirmation..." />;

  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-2xl card-surface p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h1 className="mt-5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Order Confirmed!
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Thank you for shopping with Khareedo.com. We&apos;ve reserved your items and started
          preparing your package.
        </p>

        {order && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-left space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Order Number
                </p>
                <p className="text-base font-extrabold text-slate-900">{order.orderNumber}</p>
              </div>
              <div className="flex items-center gap-2">
                <OrderStatusBadge status={order.orderStatus} />
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
            </div>

            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-400">Delivering To</p>
                <p className="font-bold text-slate-900">{order.shippingAddress?.fullName}</p>
                <p className="text-xs text-slate-600">
                  {order.shippingAddress?.city}, {order.shippingAddress?.state} —{' '}
                  {order.shippingAddress?.postalCode}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs font-semibold text-slate-400">Total Amount</p>
                <p className="text-xl font-extrabold text-slate-900">
                  {formatCurrency(order.pricing?.totalAmount)}
                </p>
                <p className="text-xs text-slate-500">
                  {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Razorpay Test Payment'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {order && (
            <Link to={`/orders/${order._id}`} className="btn-primary">
              <Package className="h-4 w-4" />
              Track Order Details
            </Link>
          )}
          <Link to="/products" className="btn-secondary">
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
