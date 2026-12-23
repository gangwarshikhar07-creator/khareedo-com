import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/format';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { RatingStars } from '../components/common/RatingStars';
import { SmartImage } from '../components/common/SmartImage';

export function WishlistPage() {
  const { isAuthenticated } = useAuth();
  const { products, loading, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (!isAuthenticated) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={Heart}
          title="Sign in to view your wishlist"
          description="Save your favorite products across devices and move them to your cart anytime."
          actionLabel="Sign In"
          actionTo="/login?redirect=/wishlist"
        />
      </div>
    );
  }

  if (loading) return <LoadingSpinner fullPage label="Loading your wishlist..." />;

  if (products.length === 0) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any product to save it here for later."
          actionLabel="Explore Products"
          actionTo="/products"
        />
      </div>
    );
  }

  async function handleMoveToCart(product) {
    const ok = await addToCart(product, 1);
    if (ok) await toggleWishlist(product._id);
  }

  return (
    <div className="container-page py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Saved Wishlist
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {products.length} saved item{products.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <div key={product._id} className="card-surface flex flex-col overflow-hidden">
            <Link to={`/products/${product.slug}`} className="aspect-square bg-slate-100 overflow-hidden">
              <SmartImage
                src={product.images?.[0]}
                alt={product.name}
                className="h-full w-full object-cover transition hover:scale-105"
              />
            </Link>
            <div className="flex flex-1 flex-col p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {product.brand}
              </p>
              <Link
                to={`/products/${product.slug}`}
                className="mt-1 line-clamp-2 text-sm font-bold text-slate-900 hover:text-brand-600"
              >
                {product.name}
              </Link>
              <div className="mt-2">
                <RatingStars rating={product.ratingsAverage} count={product.ratingsCount} showValue />
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-lg font-extrabold text-slate-900">
                  {formatCurrency(product.price)}
                </span>
                {product.mrp > product.price && (
                  <span className="text-xs text-slate-400 line-through">
                    {formatCurrency(product.mrp)}
                  </span>
                )}
              </div>

              <div className="mt-auto flex gap-2 pt-4">
                <button
                  type="button"
                  disabled={product.stock < 1}
                  onClick={() => handleMoveToCart(product)}
                  className="btn-primary flex-1 py-2 text-xs"
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  {product.stock < 1 ? 'Out of Stock' : 'Move to Cart'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product._id)}
                  className="btn-secondary px-3 py-2 text-rose-600 hover:bg-rose-50"
                  aria-label="Remove from wishlist"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
