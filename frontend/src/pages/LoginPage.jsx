import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = searchParams.get('redirect') || location.state?.from?.pathname || '/';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login(email, password);
      showToast(data.message || 'Welcome back!');
      navigate(data.user?.role === 'admin' && redirectTo === '/' ? '/admin' : redirectTo, {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container-page flex min-h-[75vh] items-center justify-center py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-hover md:grid-cols-12">
        {/* Left brand panel */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-brand-950 via-brand-900 to-indigo-800 p-9 text-white md:col-span-5 md:flex">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <span className="text-xl font-extrabold">
                Khareedo<span className="text-accent-400">.com</span>
              </span>
            </div>
            <h2 className="mt-8 text-2xl font-extrabold leading-snug">
              Welcome back to smarter shopping.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-indigo-100">
              Sign in to access your persistent cart, saved wishlist, fast checkout, and real-time
              order tracking.
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs space-y-2 backdrop-blur-sm">
            <p className="font-bold uppercase tracking-wider text-accent-300">Demo Accounts</p>
            <button
              type="button"
              onClick={() => {
                setEmail('customer@Khareedo.com.com');
                setPassword('Customer@123');
              }}
              className="block w-full rounded-lg bg-white/10 px-3 py-2 text-left transition hover:bg-white/20"
            >
              <span className="font-bold">Customer:</span> customer@Khareedo.com.com / Customer@123
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@Khareedo.com.com');
                setPassword('Admin@123');
              }}
              className="block w-full rounded-lg bg-white/10 px-3 py-2 text-left transition hover:bg-white/20"
            >
              <span className="font-bold">Admin:</span> admin@Khareedo.com.com / Admin@123
            </button>
          </div>
        </div>

        {/* Form panel */}
        <div className="p-7 sm:p-10 md:col-span-7">
          <h1 className="text-2xl font-extrabold text-slate-900">Sign In</h1>
          <p className="mt-1 text-sm text-slate-500">
            New to Khareedo.com?{' '}
            <Link to="/register" className="font-bold text-brand-600 hover:underline">
              Create an account
            </Link>
          </p>

          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-brand-600 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          {/* Mobile quick fill hint */}
          <div className="mt-6 flex flex-wrap gap-2 md:hidden">
            <button
              type="button"
              onClick={() => {
                setEmail('customer@Khareedo.com.com');
                setPassword('Customer@123');
              }}
              className="btn-secondary flex-1 text-xs"
            >
              Fill Customer Demo
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@Khareedo.com.com');
                setPassword('Admin@123');
              }}
              className="btn-secondary flex-1 text-xs"
            >
              Fill Admin Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
