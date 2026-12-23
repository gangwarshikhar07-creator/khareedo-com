import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingCart, Tag, Trash2, Truck, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '../utils/format';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { SmartImage } from '../components/common/SmartImage';

export function CartPage() {
  const { items, itemCount, pricing, availableCoupons, loading, updateQuantity, removeFromCart, applyCoupon } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');

  if (loading && items.length === 0) {
    return <LoadingSpinner fullPage label="Loading your cart..." />;
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={ShoppingCart}
          title="Your shopping cart is empty"
          description="Looks like you haven't added anything yet. Explore our latest deals and top-rated picks."
          actionLabel="Start Shopping"
          actionTo="/products"
        />
      </div>
    );
  }

  async function handleApplyCoupon(e) {
    e.preventDefault();
    const ok = await applyCoupon(couponInput);
    if (ok) setCouponInput('');
  }

  return (
    <div className="container-page py-8">
      <div className="flex flex-wrap items-end justify-between gap-2 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Shopping Cart
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {itemCount} item{itemCount === 1 ? '' : 's'} in your bag
          </p>
        </div>
        <Link to="/products" className="text-sm font-semibold text-brand-600 hover:underline">
          Continue Shopping
        </Link>
      </div>

      {/* Free delivery progress banner */}
      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-medium text-emerald-800">
        <Truck className="h-5 w-5 shrink-0 text-emerald-600" />
        {pricing.amountForFreeDelivery === 0 ? (
          <span>You&apos;ve unlocked <strong>FREE Express Delivery</strong> on this order!</span>
        ) : (
          <span>
            Add <strong>{formatCurrency(pricing.amountForFreeDelivery)}</strong> more to get{' '}
            <strong>FREE Express Delivery</strong>.
          </span>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Items list */}
        <div className="lg:col-span-8 space-y-4">
          {items.map(({ product, quantity, lineTotal }) => (
            <div key={product._id} className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
              <Link
                to={`/products/${product.slug}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
              >
                <SmartImage
                  src={product.images?.[0]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {product.brand}
                </p>
                <Link
                  to={`/products/${product.slug}`}
                  className="line-clamp-2 text-base font-bold text-slate-900 hover:text-brand-600"
                >
                  {product.name}
                </Link>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-base font-extrabold text-slate-900">
                    {formatCurrency(product.price)}
                  </span>
                  {product.mrp > product.price && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatCurrency(product.mrp)}
                    </span>
                  )}
                </div>
                {product.stock <= (product.lowStockThreshold || 8) && (
                  <p className="mt-1 text-xs font-semibold text-amber-600">
                    Only {product.stock} left in stock
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <p className="text-base font-extrabold text-slate-900">
                  {formatCurrency(lineTotal)}
                </p>

                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product._id, quantity - 1)}
                      className="p-2 text-slate-600 hover:text-slate-900"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                    <button
                      type="button"
                      disabled={quantity >= Math.min(product.stock || 20, 20)}
                      onClick={() => updateQuantity(product._id, quantity + 1)}
                      className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product._id)}
                    className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="card-surface p-5 sticky top-32 space-y-5">
            <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>

            {/* Coupon section */}
            <div className="space-y-2">
              {pricing.couponCode ? (
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm">
                  <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700">
                    <Tag className="h-4 w-4" /> {pricing.couponCode} applied
                  </span>
                  <button
                    type="button"
                    onClick={() => applyCoupon('')}
                    className="text-emerald-700 hover:text-emerald-900"
                    aria-label="Remove coupon"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Coupon (KHAREEDO10)"
                    className="input-field py-2 text-xs uppercase"
                  />
                  <button type="submit" className="btn-secondary shrink-0 px-3.5 py-2 text-xs">
                    Apply
                  </button>
                </form>
              )}

              {availableCoupons?.length > 0 && !pricing.couponCode && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {availableCoupons.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCouponInput(c.code)}
                      className="rounded-lg border border-dashed border-brand-300 bg-brand-50/70 px-2 py-0.5 text-[11px] font-bold text-brand-700 hover:bg-brand-100"
                      title={c.description}
                    >
                      {c.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2.5 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Total MRP</span>
                <span>{formatCurrency(pricing.mrpTotal)}</span>
              </div>
              {pricing.catalogDiscount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount on MRP</span>
                  <span>-{formatCurrency(pricing.catalogDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">{formatCurrency(pricing.subtotal)}</span>
              </div>
              {pricing.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Coupon Discount ({pricing.couponCode})</span>
                  <span>-{formatCurrency(pricing.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charges</span>
                <span className={pricing.deliveryCharge === 0 ? 'font-bold text-emerald-600' : ''}>
                  {pricing.deliveryCharge === 0 ? 'FREE' : formatCurrency(pricing.deliveryCharge)}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-base font-extrabold text-slate-900">Final Payable</span>
                <span className="text-xl font-extrabold text-slate-900">
                  {formatCurrency(pricing.totalAmount)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Includes {formatCurrency(pricing.gstIncluded)} GST • Calculated securely on server
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate(isAuthenticated ? '/checkout' : '/login?redirect=/checkout')}
              className="btn-accent w-full py-3.5 text-sm"
            >
              {isAuthenticated ? 'Proceed to Checkout' : 'Sign In to Checkout'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
