import { Link, useSearchParams } from 'react-router-dom';
import { RefreshCcw, ShoppingCart, XCircle } from 'lucide-react';

export function PaymentFailedPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId');
  const reason = searchParams.get('reason') || 'The payment could not be completed.';

  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-lg card-surface p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <XCircle className="h-9 w-9" />
        </div>

        <h1 className="mt-5 text-2xl font-extrabold text-slate-900">Payment Not Completed</h1>
        <p className="mt-2 text-sm text-slate-600">{reason}</p>
        <p className="mt-3 text-xs text-slate-500">
          No money was charged if the transaction failed, and your cart items are still saved so
          you can try again safely.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/checkout" className="btn-accent">
            <RefreshCcw className="h-4 w-4" />
            Retry Checkout
          </Link>
          <Link to="/cart" className="btn-secondary">
            <ShoppingCart className="h-4 w-4" />
            View Cart
          </Link>
          {orderId && (
            <Link to={`/orders/${orderId}`} className="w-full text-xs font-semibold text-brand-600 hover:underline">
              View order attempt details
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
