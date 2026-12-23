import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Banknote,
  CheckCircle2,
  Copy,
  CreditCard,
  Info,
  Lock,
  MapPin,
  Plus,
  QrCode,
  ShoppingBag,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, generateIdempotencyKey } from '../utils/format';
import { loadRazorpayScript } from '../utils/loadRazorpay';
import { EmptyState } from '../components/common/EmptyState';
import { SmartImage } from '../components/common/SmartImage';

const INITIAL_ADDRESS = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  landmark: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: true,
};

export function CheckoutPage() {
  const { user, updateUserState } = useAuth();
  const { items, pricing, fetchCart, clearLocalCartState } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState(INITIAL_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [upiTransactionId, setUpiTransactionId] = useState('');
  const [paymentConfig, setPaymentConfig] = useState({
    razorpayConfigured: false,
    razorpayKeyId: '',
    upiConfigured: false,
    upiId: '',
    upiPayeeName: 'Khareedo.com',
    upiQrImageUrl: '',
  });
  const [placingOrder, setPlacingOrder] = useState(false);
  const idempotencyKeyRef = useRef(generateIdempotencyKey());

  // Initialize default selected address
  useEffect(() => {
    const addresses = user?.addresses || [];
    if (addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddressId(def._id);
      setShowNewAddressForm(false);
    } else if (addresses.length === 0) {
      setShowNewAddressForm(true);
    }
  }, [user?.addresses, selectedAddressId]);

  useEffect(() => {
    api
      .get('/orders/payment-config')
      .then(({ data }) => {
        setPaymentConfig(data);
        if (data.razorpayConfigured) {
          setPaymentMethod('RAZORPAY');
        } else if (data.upiConfigured) {
          setPaymentMethod('UPI_QR');
        }
      })
      .catch(() => {});
  }, []);

  if (items.length === 0) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add products to your cart before proceeding to checkout."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  async function handleSaveAddress(e) {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const { data } = await api.post('/users/addresses', newAddress);
      updateUserState(data.user);
      const added = data.addresses?.[data.addresses.length - 1];
      if (added) setSelectedAddressId(added._id);
      setNewAddress(INITIAL_ADDRESS);
      setShowNewAddressForm(false);
      showToast('Shipping address saved!');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingAddress(false);
    }
  }

  async function handlePlaceOrder() {
    if (!selectedAddressId) {
      showToast('Please select or save a shipping address first.', 'error');
      return;
    }

    if (paymentMethod === 'UPI_QR') {
      const cleanUtr = upiTransactionId.trim().toUpperCase();
      if (!/^[A-Z0-9]{8,30}$/.test(cleanUtr)) {
        showToast('Please enter a valid 8–30 character UPI UTR / Transaction ID.', 'error');
        return;
      }
    }

    setPlacingOrder(true);
    try {
      const { data } = await api.post('/orders/checkout', {
        shippingAddressId: selectedAddressId,
        paymentMethod,
        couponCode: pricing.couponCode || '',
        idempotencyKey: idempotencyKeyRef.current,
        ...(paymentMethod === 'UPI_QR' ? { upiTransactionId: upiTransactionId.trim().toUpperCase() } : {}),
      });

      const createdOrder = data.order;

      // ---------- Cash on Delivery or UPI QR ----------
      if (paymentMethod === 'COD' || paymentMethod === 'UPI_QR') {
        clearLocalCartState();
        idempotencyKeyRef.current = generateIdempotencyKey();
        showToast('Order placed successfully!');
        navigate(`/payment/success/${createdOrder._id}`, { replace: true });
        return;
      }

      // ---------- Razorpay Test Mode Hosted Checkout ----------
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        showToast('Could not load Razorpay Checkout SDK. Check your internet connection.', 'error');
        navigate(`/payment/failed?orderId=${createdOrder._id}&reason=SDK%20load%20failed`);
        return;
      }

      const options = {
        key: data.razorpay.keyId,
        amount: data.razorpay.amount,
        currency: data.razorpay.currency || 'INR',
        name: 'Khareedo.com',
        description: `Order ${createdOrder.orderNumber}`,
        order_id: data.razorpay.orderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || '',
        },
        theme: { color: '#4338ca' },
        handler: async (response) => {
          try {
            await api.post('/orders/verify-payment', {
              orderId: createdOrder._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            clearLocalCartState();
            idempotencyKeyRef.current = generateIdempotencyKey();
            showToast('Payment verified and order confirmed!');
            navigate(`/payment/success/${createdOrder._id}`, { replace: true });
          } catch (verifyErr) {
            const msg = getErrorMessage(verifyErr, 'Payment signature verification failed.');
            showToast(msg, 'error');
            navigate(
              `/payment/failed?orderId=${createdOrder._id}&reason=${encodeURIComponent(msg)}`
            );
          } finally {
            setPlacingOrder(false);
          }
        },
        modal: {
          ondismiss: async () => {
            await api
              .post(`/orders/${createdOrder._id}/payment-failed`, {
                reason: 'Checkout modal closed before completing payment.',
              })
              .catch(() => {});
            idempotencyKeyRef.current = generateIdempotencyKey();
            setPlacingOrder(false);
            navigate(
              `/payment/failed?orderId=${createdOrder._id}&reason=${encodeURIComponent(
                'Payment window was closed before completion.'
              )}`
            );
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async (response) => {
        const reason = response.error?.description || 'Payment declined by test gateway.';
        await api.post(`/orders/${createdOrder._id}/payment-failed`, { reason }).catch(() => {});
        idempotencyKeyRef.current = generateIdempotencyKey();
        setPlacingOrder(false);
        navigate(
          `/payment/failed?orderId=${createdOrder._id}&reason=${encodeURIComponent(reason)}`
        );
      });
      rzp.open();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
      fetchCart();
      setPlacingOrder(false);
    }
  }

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Select your shipping address and complete payment securely
          </p>
        </div>
        <Link to="/cart" className="text-sm font-semibold text-brand-600 hover:underline">
          Back to Cart
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Shipping Address */}
          <section className="card-surface p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-900 text-xs font-bold text-white">
                  1
                </div>
                <h2 className="text-lg font-extrabold text-slate-900">Shipping Address</h2>
              </div>
              {user?.addresses?.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowNewAddressForm((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
                >
                  <Plus className="h-4 w-4" />
                  {showNewAddressForm ? 'Cancel' : 'Add New Address'}
                </button>
              )}
            </div>

            {user?.addresses?.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {user.addresses.map((addr) => {
                  const selected = selectedAddressId === addr._id;
                  return (
                    <button
                      key={addr._id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr._id)}
                      className={`rounded-2xl border-2 p-4 text-left transition ${
                        selected
                          ? 'border-brand-600 bg-brand-50/50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-brand-700">
                          <MapPin className="h-3.5 w-3.5" /> {addr.label}
                        </span>
                        {selected && <CheckCircle2 className="h-5 w-5 text-brand-600" />}
                      </div>
                      <p className="mt-2 text-sm font-bold text-slate-900">{addr.fullName}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {addr.street}
                        {addr.landmark ? `, ${addr.landmark}` : ''}
                        <br />
                        {addr.city}, {addr.state} — {addr.postalCode}
                      </p>
                      <p className="mt-1.5 text-xs font-medium text-slate-500">Phone: {addr.phone}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {showNewAddressForm && (
              <form onSubmit={handleSaveAddress} className="mt-5 grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name *</label>
                  <input
                    required
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                    className="input-field"
                    placeholder="Priya Sharma"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Phone Number *</label>
                  <input
                    required
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    className="input-field"
                    placeholder="9876543210"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Street Address *</label>
                  <input
                    required
                    value={newAddress.street}
                    onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                    className="input-field"
                    placeholder="House/Flat No., Building, Street"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Landmark</label>
                  <input
                    value={newAddress.landmark}
                    onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })}
                    className="input-field"
                    placeholder="Near metro / park"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Address Label</label>
                  <select
                    value={newAddress.label}
                    onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                    className="input-field"
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">City *</label>
                  <input
                    required
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="input-field"
                    placeholder="Bengaluru"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">State *</label>
                    <input
                      required
                      value={newAddress.state}
                      onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      className="input-field"
                      placeholder="Karnataka"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">PIN Code *</label>
                    <input
                      required
                      value={newAddress.postalCode}
                      onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                      className="input-field"
                      placeholder="560038"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2 flex justify-end pt-2">
                  <button type="submit" disabled={savingAddress} className="btn-primary">
                    {savingAddress ? 'Saving...' : 'Save & Use This Address'}
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Step 2: Payment Method */}
          <section className="card-surface p-6">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-900 text-xs font-bold text-white">
                2
              </div>
              <h2 className="text-lg font-extrabold text-slate-900">Payment Method</h2>
            </div>

            <div className="mt-4 space-y-3">
              {/* Razorpay option */}
              <label
                className={`flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-4 transition ${
                  paymentMethod === 'RAZORPAY'
                    ? 'border-brand-600 bg-brand-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                } ${!paymentConfig.razorpayConfigured ? 'opacity-80' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'RAZORPAY'}
                  disabled={!paymentConfig.razorpayConfigured}
                  onChange={() => setPaymentMethod('RAZORPAY')}
                  className="mt-1 h-4 w-4 text-brand-600"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CreditCard className="h-5 w-5 text-brand-600" />
                    <span className="text-sm font-bold text-slate-900">
                      Razorpay Test Mode (UPI, Cards, Netbanking)
                    </span>
                    <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-700">
                      Hosted Checkout
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Opens Razorpay&apos;s secure hosted checkout modal and verifies the payment
                    signature on the server. Card details never touch Khareedo.com.
                  </p>
                  {!paymentConfig.razorpayConfigured && (
                    <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-amber-50 p-2.5 text-xs text-amber-800 border border-amber-200">
                      <Info className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        To activate Razorpay Test Mode, add <code>RAZORPAY_KEY_ID</code> and{' '}
                        <code>RAZORPAY_KEY_SECRET</code> in <code>backend/.env</code> and restart
                        the server. You can place orders right now using Cash on Delivery.
                      </span>
                    </div>
                  )}
                </div>
              </label>

              {/* Direct UPI QR / UPI ID option */}
              <label
                className={`flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-4 transition ${
                  paymentMethod === 'UPI_QR'
                    ? 'border-brand-600 bg-brand-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                } ${!paymentConfig.upiConfigured ? 'opacity-80' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'UPI_QR'}
                  disabled={!paymentConfig.upiConfigured}
                  onChange={() => setPaymentMethod('UPI_QR')}
                  className="mt-1 h-4 w-4 text-brand-600"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <QrCode className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-bold text-slate-900">
                      UPI QR / PhonePe / GPay / Paytm
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                      Direct UPI
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Scan the QR code or pay directly using your UPI app, then enter your 12-digit
                    UTR / Transaction ID to verify your order.
                  </p>

                  {!paymentConfig.upiConfigured ? (
                    <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-amber-50 p-2.5 text-xs text-amber-800 border border-amber-200">
                      <Info className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        To enable Direct UPI QR, set <code>UPI_ID</code> (e.g.{' '}
                        <code>yourname@okaxis</code>) or <code>UPI_QR_IMAGE_URL</code> in Render /{' '}
                        <code>backend/.env</code>.
                      </span>
                    </div>
                  ) : (
                    paymentMethod === 'UPI_QR' && (
                      <div className="mt-4 rounded-2xl border border-emerald-200 bg-white p-4 space-y-4">
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                          <img
                            src={
                              paymentConfig.upiQrImageUrl ||
                              `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                                `upi://pay?pa=${paymentConfig.upiId}&pn=${paymentConfig.upiPayeeName}&am=${pricing.totalAmount}&cu=INR&tn=KhareedoOrder`
                              )}`
                            }
                            alt="UPI Payment QR Code"
                            className="h-40 w-40 rounded-xl border border-slate-200 bg-white p-2 object-contain"
                          />
                          <div className="flex-1 space-y-2 text-center sm:text-left">
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                              Pay Exactly
                            </p>
                            <p className="text-2xl font-extrabold text-slate-900">
                              {formatCurrency(pricing.totalAmount)}
                            </p>
                            {paymentConfig.upiId && (
                              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                <code className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800">
                                  {paymentConfig.upiId}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(paymentConfig.upiId);
                                    showToast('UPI ID copied!');
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                                >
                                  <Copy className="h-3 w-3" /> Copy
                                </button>
                              </div>
                            )}
                            {paymentConfig.upiId && (
                              <a
                                href={`upi://pay?pa=${encodeURIComponent(
                                  paymentConfig.upiId
                                )}&pn=${encodeURIComponent(
                                  paymentConfig.upiPayeeName
                                )}&am=${pricing.totalAmount}&cu=INR&tn=KhareedoOrder`}
                                className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                              >
                                Open in UPI App
                              </a>
                            )}
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-slate-700">
                            Enter UPI UTR / Transaction Reference ID *
                          </label>
                          <input
                            type="text"
                            value={upiTransactionId}
                            onChange={(e) => setUpiTransactionId(e.target.value.toUpperCase())}
                            placeholder="e.g. 435812345678"
                            className="input-field font-mono uppercase"
                          />
                          <p className="mt-1 text-[11px] text-slate-500">
                            Order status starts as <strong>Pending (Awaiting Verification)</strong>{' '}
                            and switches to <strong>Confirmed</strong> once the admin verifies your
                            UTR.
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </label>

              {/* Cash on Delivery option */}
              <label
                className={`flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-4 transition ${
                  paymentMethod === 'COD'
                    ? 'border-brand-600 bg-brand-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-1 h-4 w-4 text-brand-600"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Banknote className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-bold text-slate-900">Cash on Delivery (COD)</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Pay with cash or UPI when your order arrives at your doorstep. Order is
                    confirmed immediately and stock is reserved atomically.
                  </p>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4">
          <div className="card-surface p-6 sticky top-32 space-y-5">
            <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map(({ product, quantity, lineTotal }) => (
                <div key={product._id} className="flex items-center gap-3">
                  <SmartImage
                    src={product.images?.[0]}
                    alt={product.name}
                    className="h-14 w-14 shrink-0 rounded-xl border border-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-slate-900">{product.name}</p>
                    <p className="text-[11px] text-slate-500">Qty: {quantity}</p>
                  </div>
                  <p className="text-xs font-bold text-slate-900">{formatCurrency(lineTotal)}</p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(pricing.subtotal)}</span>
              </div>
              {pricing.couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Coupon ({pricing.couponCode})</span>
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

            <div className="border-t border-slate-200 pt-4 flex items-baseline justify-between">
              <span className="text-base font-extrabold text-slate-900">Total Payable</span>
              <span className="text-xl font-extrabold text-slate-900">
                {formatCurrency(pricing.totalAmount)}
              </span>
            </div>

            <button
              type="button"
              disabled={placingOrder || !selectedAddressId}
              onClick={handlePlaceOrder}
              className="btn-accent w-full py-3.5 text-sm"
            >
              <Lock className="h-4 w-4" />
              {placingOrder
                ? 'Processing Order...'
                : paymentMethod === 'RAZORPAY'
                ? `Pay ${formatCurrency(pricing.totalAmount)} with Razorpay`
                : paymentMethod === 'UPI_QR'
                ? `Submit UPI Payment & Place Order`
                : `Place Order (${formatCurrency(pricing.totalAmount)})`}
            </button>

            <p className="text-center text-[11px] text-slate-400">
              All totals and stock checks are strictly verified on the server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
