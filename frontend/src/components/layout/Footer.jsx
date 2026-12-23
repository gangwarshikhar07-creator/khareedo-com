import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, Truck, Headphones, RotateCcw } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export function Footer() {
  const [email, setEmail] = useState('');
  const { showToast } = useToast();

  function handleSubscribe(e) {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    showToast(`Subscribed ${email.trim()} to Khareedo.com deal alerts!`);
    setEmail('');
  }

  return (
    <footer className="no-print mt-16 border-t border-slate-200 bg-brand-950 text-slate-300">
      {/* Trust strip */}
      <div className="border-b border-slate-800">
        <div className="container-page grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {[
            { icon: Truck, title: 'Free Express Delivery', desc: 'On all orders above ₹999' },
            { icon: ShieldCheck, title: 'Secure Payments', desc: 'Razorpay Test Mode & COD' },
            { icon: RotateCcw, title: 'Easy Cancellation', desc: 'Instant stock-backed order cancel' },
            { icon: Headphones, title: '24/7 Support', desc: 'Dedicated order & help desk' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-accent-400">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">{title}</p>
                <p className="mt-0.5 text-xs text-slate-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main footer grid */}
      <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500 text-white">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-white">
              Khareedo<span className="text-accent-400">.com</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            A modern full-stack e-commerce marketplace built with React, Node.js, Express, MongoDB,
            and Razorpay Test Mode.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">Shop</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/products" className="hover:text-white transition">All Products</Link></li>
            <li><Link to="/products?trending=true" className="hover:text-white transition">Trending Deals</Link></li>
            <li><Link to="/products?bestSeller=true" className="hover:text-white transition">Best Sellers</Link></li>
            <li><Link to="/products?category=electronics" className="hover:text-white transition">Electronics</Link></li>
            <li><Link to="/products?category=fashion" className="hover:text-white transition">Fashion</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">Account</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/profile" className="hover:text-white transition">My Profile & Addresses</Link></li>
            <li><Link to="/orders" className="hover:text-white transition">Order History & Tracking</Link></li>
            <li><Link to="/wishlist" className="hover:text-white transition">Saved Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-white transition">Shopping Cart</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white">Deal Alerts</h4>
          <p className="mt-4 text-sm text-slate-400">
            Get early access to seasonal sales and exclusive coupon codes.
          </p>
          <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-accent-500 focus:outline-none"
            />
            <button type="submit" className="btn-accent shrink-0 px-4 py-2 text-xs">
              Join
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Khareedo.com. Built for full-stack e-commerce demonstration.</p>
          <p>Demo Checkout uses Razorpay Test Mode • Never stores card details</p>
        </div>
      </div>
    </footer>
  );
}
