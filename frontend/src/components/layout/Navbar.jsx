import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
  ChevronDown,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../utils/format';
import { SmartImage } from '../common/SmartImage';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  const searchRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  // Debounced live search suggestions
  useEffect(() => {
    const trimmed = searchTerm.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/products/suggestions', { params: { q: trimmed } });
        setSuggestions(data.suggestions || []);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      }
    }, 240);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Close popovers on outside click
  useEffect(() => {
    function handleOutsideClick(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    setShowSuggestions(false);
    setMobileMenuOpen(false);
    const trimmed = searchTerm.trim();
    navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
  }

  async function handleLogout() {
    await logout();
    setAccountOpen(false);
    setMobileMenuOpen(false);
    showToast('Signed out successfully.');
    navigate('/');
  }

  return (
    <header className="no-print sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Slim announcement strip */}
      <div className="bg-brand-900 px-4 py-1.5 text-center text-xs font-medium text-slate-100">
        Free Express Delivery on orders above ₹999 • Use code{' '}
        <span className="font-bold text-accent-400">KHAREEDO10</span> for 10% off your first order
      </div>

      <div className="container-page">
        <div className="flex h-16 items-center gap-3 md:gap-6">
          {/* Logo */}
          <Link to="/" className="flex shrink-0 items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-900 text-white shadow-sm transition group-hover:scale-105">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div className="hidden sm:block">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Khareedo<span className="text-accent-500">.com</span>
              </span>
            </div>
          </Link>

          {/* Search bar with instant dropdown */}
          <div ref={searchRef} className="relative flex-1 max-w-2xl">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                placeholder="Search laptops, headphones, sneakers, brands..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-20 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
                aria-label="Search products"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-brand-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600"
              >
                Search
              </button>
            </form>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-hover">
                <p className="border-b border-slate-100 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Suggested Products
                </p>
                <ul>
                  {suggestions.map((item) => (
                    <li key={item._id}>
                      <Link
                        to={`/products/${item.slug}`}
                        onClick={() => {
                          setShowSuggestions(false);
                          setSearchTerm('');
                        }}
                        className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-slate-50"
                      >
                        <SmartImage
                          src={item.images?.[0]}
                          alt={item.name}
                          className="h-10 w-10 rounded-lg border border-slate-100 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                          <p className="text-xs text-slate-500">{item.brand}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-900">{formatCurrency(item.price)}</p>
                          {item.discountPercent > 0 && (
                            <p className="text-[11px] font-semibold text-emerald-600">
                              {item.discountPercent}% off
                            </p>
                          )}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Desktop Action Icons */}
          <div className="hidden md:flex items-center gap-1.5">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-2 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin
              </Link>
            )}

            <Link
              to="/wishlist"
              className="relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              title="Wishlist"
            >
              <Heart className="h-5 w-5" />
              <span className="hidden lg:inline">Wishlist</span>
              {wishlistCount > 0 && (
                <span className="absolute -right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              className="relative flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              title="Shopping Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="hidden lg:inline">Cart</span>
              {itemCount > 0 && (
                <span className="absolute -right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Account dropdown */}
            {isAuthenticated ? (
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-900 text-xs font-bold text-white">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="max-w-[96px] truncate hidden lg:inline">
                    {user?.name?.split(' ')[0]}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 shadow-hover">
                    <div className="border-b border-slate-100 px-4 py-2.5">
                      <p className="truncate text-sm font-bold text-slate-900">{user?.name}</p>
                      <p className="truncate text-xs text-slate-500">{user?.email}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <User className="h-4 w-4 text-slate-400" />
                      My Profile & Addresses
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <Package className="h-4 w-4 text-slate-400" />
                      My Orders
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Admin Dashboard
                      </Link>
                    )}
                    <div className="my-1 border-t border-slate-100" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary ml-1 px-4 py-2 text-xs sm:text-sm">
                <User className="h-4 w-4" />
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile icons */}
          <div className="flex items-center gap-1 md:hidden">
            <Link to="/cart" className="relative rounded-xl p-2 text-slate-700">
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent-500 px-1 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-xl p-2 text-slate-700 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Category quick bar */}
        <nav className="hidden md:flex items-center gap-1 overflow-x-auto border-t border-slate-100 py-2 text-xs font-semibold text-slate-600">
          <Link
            to="/products"
            className="shrink-0 rounded-lg px-3 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
          >
            All Products
          </Link>
          <Link
            to="/products?trending=true"
            className="shrink-0 rounded-lg px-3 py-1.5 text-accent-600 transition hover:bg-accent-50"
          >
            Trending Deals
          </Link>
          {categories.slice(0, 12).map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat.slug}`}
              className="shrink-0 rounded-lg px-3 py-1.5 transition hover:bg-slate-100 hover:text-slate-900"
            >
              {cat.name}
            </Link>
          ))}
        </nav>
      </div>

      {/* Mobile slide-down menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          <div className="grid grid-cols-2 gap-2 border-b border-slate-100 pb-3">
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-slate-50 px-3 py-2 text-center text-sm font-semibold text-slate-800"
            >
              Shop All
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl bg-slate-50 px-3 py-2 text-center text-sm font-semibold text-slate-800"
            >
              Wishlist ({wishlistCount})
            </Link>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="mt-4 space-y-1 border-t border-slate-100 pt-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  My Profile ({user?.name})
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  My Orders
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-xl bg-brand-50 px-3 py-2 text-sm font-bold text-brand-700"
                  >
                    Admin Dashboard
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary text-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-secondary text-center"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
