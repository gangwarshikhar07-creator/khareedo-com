import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Flame, Star, ShieldCheck, Zap } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatCurrency, getDiscountPercent } from '../../utils/format';
import { SmartImage } from '../common/SmartImage';

export function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  const saved = isWishlisted(product._id);
  const discount = product.discountPercent || getDiscountPercent(product.mrp, product.price);
  const outOfStock = product.stock < 1;

  async function handleBuyNow() {
    const added = await addToCart(product, 1);
    if (added) navigate('/checkout');
  }

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-hover">
      {/* Image area */}
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Link to={`/products/${product.slug}`} className="block h-full w-full">
          <SmartImage
            src={product.images?.[0]}
            alt={product.name}
            label={product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="inline-flex w-fit rounded-lg bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
              {discount}% OFF
            </span>
          )}
          {product.isTrending && !outOfStock && (
            <span className="inline-flex w-fit items-center gap-1 rounded-lg bg-accent-500 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
              <Flame className="h-3 w-3" />
              Deal
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product._id)}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur-sm transition hover:scale-110 ${
            saved ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500' : ''}`} />
        </button>

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/45 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wide text-slate-900">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Details area */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {product.brand}
          </p>
          <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-brand-700">
            <ShieldCheck className="h-3 w-3" /> K-Assured
          </span>
        </div>

        <Link
          to={`/products/${product.slug}`}
          className="mt-1 line-clamp-2 text-sm font-bold text-slate-900 transition hover:text-brand-600"
        >
          {product.name}
        </Link>

        {/* Flipkart-style green rating pill */}
        <div className="mt-2 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
            {(product.ratingsAverage || 0).toFixed(1)}
            <Star className="h-2.5 w-2.5 fill-white text-white" />
          </span>
          <span className="text-xs font-medium text-slate-500">
            ({product.soldCount || product.ratingsCount || 0})
          </span>
        </div>

        {/* Pricing */}
        <div className="mt-auto pt-3">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-lg font-extrabold text-slate-900">
              {formatCurrency(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(product.mrp)}
              </span>
            )}
            {discount > 0 && (
              <span className="text-xs font-bold text-emerald-600">{discount}% off</span>
            )}
          </div>

          <p className="mt-1 text-[11px] font-medium text-slate-500">
            {product.price >= 999 ? 'Free Express Delivery' : 'Fast Delivery • Bank Offers'}
          </p>

          {!outOfStock && product.stock <= (product.lowStockThreshold || 8) && (
            <p className="mt-0.5 text-[11px] font-bold text-amber-600">
              Only {product.stock} left!
            </p>
          )}

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, 1)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-900 px-2 py-2.5 text-[11px] font-bold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Add to Cart
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={handleBuyNow}
              className="flex items-center justify-center gap-1 rounded-xl bg-accent-500 px-2 py-2.5 text-[11px] font-bold text-white transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              <Zap className="h-3.5 w-3.5" />
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
