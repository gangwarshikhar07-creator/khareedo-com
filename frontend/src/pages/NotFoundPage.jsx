import { Link } from 'react-router-dom';
import { Home, ShoppingBag } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-7xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        The page you&apos;re looking for might have been moved or doesn&apos;t exist.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn-primary">
          <Home className="h-4 w-4" /> Go Home
        </Link>
        <Link to="/products" className="btn-secondary">
          <ShoppingBag className="h-4 w-4" /> Shop Products
        </Link>
      </div>
    </div>
  );
}
