import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MapPin, Printer, XCircle } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDateTime } from '../utils/format';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorState } from '../components/common/ErrorState';
import { OrderStatusBadge, PaymentStatusBadge } from '../components/common/StatusBadge';
import { SmartImage } from '../components/common/SmartImage';

const TRACKING_STEPS = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];

export function OrderDetailPage() {
  const { orderId } = useParams();
  const { showToast } = useToast();

  const [order, setOrder] = useState(null);
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/orders/${orderId}`);
      setOrder(data.order);
      setPayment(data.payment);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  async function handleCancelOrder() {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this order? Stock will be restored automatically.'
    );
    if (!confirmed) return;

    setCancelling(true);
    try {
      await api.post(`/orders/${orderId}/cancel`, {
        reason: 'Cancelled by customer from Order Details',
      });
      showToast('Order cancelled successfully.');
      loadOrder();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setCancelling(false);
    }
  }

  if (loading) return <LoadingSpinner fullPage label="Loading order details..." />;
  if (error || !order) {
    return (
      <div className="container-page py-12">
        <ErrorState message={error || 'Order not found.'} onRetry={loadOrder} />
      </div>
    );
  }

  const canCancel = ['Pending', 'Confirmed'].includes(order.orderStatus);
  const activeStepIndex = TRACKING_STEPS.indexOf(order.orderStatus);

  return (
    <div className="container-page py-8 space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-600">
          <ArrowLeft className="h-4 w-4" />
          Back to My Orders
        </Link>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => window.print()} className="btn-secondary text-xs">
            <Printer className="h-4 w-4" />
            Print Invoice
          </button>
          {canCancel && (
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancelOrder}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
            >
              <XCircle className="h-4 w-4" />
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>

      {/* Header card */}
      <div className="card-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Order Receipt</p>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{order.orderNumber}</h1>
            <p className="mt-1 text-xs text-slate-500">Placed on {formatDateTime(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2">
            <OrderStatusBadge status={order.orderStatus} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>

        {/* Tracking Timeline */}
        {order.orderStatus !== 'Cancelled' ? (
          <div className="mt-8 grid grid-cols-4 gap-2">
            {TRACKING_STEPS.map((step, idx) => {
              const completed = idx <= activeStepIndex;
              return (
                <div key={step} className="relative text-center">
                  <div
                    className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                      completed
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-200 bg-white text-slate-400'
                    }`}
                  >
                    {completed ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
                  </div>
                  <p
                    className={`mt-2 text-xs font-bold ${
                      completed ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <strong>This order was cancelled.</strong>{' '}
            {order.cancelledReason && `Reason: ${order.cancelledReason}`}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Items */}
        <div className="lg:col-span-8 card-surface p-6">
          <h2 className="text-base font-extrabold text-slate-900">Items Ordered</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4 py-4">
                <SmartImage
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-16 shrink-0 rounded-xl border border-slate-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-400">{item.brand}</p>
                  <p className="truncate text-sm font-bold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatCurrency(item.price)} × {item.quantity}
                  </p>
                </div>
                <p className="text-sm font-extrabold text-slate-900">
                  {formatCurrency(item.lineTotal)}
                </p>
              </div>
            ))}
          </div>

          {order.statusHistory?.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <h3 className="text-sm font-bold text-slate-900">Tracking Updates</h3>
              <ul className="mt-3 space-y-2.5">
                {[...order.statusHistory].reverse().map((event, idx) => (
                  <li key={idx} className="flex items-start justify-between gap-3 text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{event.status}</span>
                      {event.note && <span className="text-slate-500"> — {event.note}</span>}
                    </div>
                    <span className="shrink-0 text-slate-400">{formatDateTime(event.updatedAt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Address & Billing Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="card-surface p-5">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <MapPin className="h-4 w-4 text-brand-600" /> Shipping Address
            </h2>
            <p className="mt-3 text-sm font-bold text-slate-900">
              {order.shippingAddress?.fullName}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {order.shippingAddress?.street}
              {order.shippingAddress?.landmark ? `, ${order.shippingAddress.landmark}` : ''}
              <br />
              {order.shippingAddress?.city}, {order.shippingAddress?.state} —{' '}
              {order.shippingAddress?.postalCode}
              <br />
              Phone: {order.shippingAddress?.phone}
            </p>
          </div>

          <div className="card-surface p-5 space-y-2.5 text-sm">
            <h2 className="text-sm font-extrabold text-slate-900 pb-2 border-b border-slate-100">
              Payment Summary
            </h2>
            <div className="flex justify-between text-slate-600">
              <span>Method</span>
              <span className="font-semibold text-slate-900">
                {order.paymentMethod === 'COD' ? 'Cash on Delivery' : 'Razorpay'}
              </span>
            </div>
            {payment?.razorpayPaymentId && (
              <div className="flex justify-between text-xs text-slate-500">
                <span>Payment ID</span>
                <span className="font-mono">{payment.razorpayPaymentId}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.pricing?.subtotal)}</span>
            </div>
            {order.pricing?.couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Coupon ({order.pricing.couponCode})</span>
                <span>-{formatCurrency(order.pricing.couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Delivery</span>
              <span>
                {order.pricing?.deliveryCharge === 0
                  ? 'FREE'
                  : formatCurrency(order.pricing?.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <span>Total</span>
              <span>{formatCurrency(order.pricing?.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
