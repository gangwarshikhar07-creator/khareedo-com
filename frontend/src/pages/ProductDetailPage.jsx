import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
  Zap,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { formatCurrency, formatDate, getDiscountPercent } from '../utils/format';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorState } from '../components/common/ErrorState';
import { InteractiveStarPicker, RatingStars } from '../components/common/RatingStars';
import { SmartImage } from '../components/common/SmartImage';
import { ProductCard } from '../components/product/ProductCard';

export function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [distribution, setDistribution] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/products/${idOrSlug}`);
      setProduct(data.product);
      setRelated(data.related || []);
      setActiveImage(0);
      setQuantity(1);

      const revRes = await api.get(`/products/${data.product._id}/reviews`);
      setReviews(revRes.data.reviews || []);
      setDistribution(revRes.data.distribution || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
    } catch (err) {
      setError(getErrorMessage(err, 'Product could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, [idOrSlug]);

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [loadProduct]);

  async function handleBuyNow() {
    const added = await addToCart(product, quantity);
    if (added) navigate('/checkout');
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to write a product review.', 'info');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/products/${product._id}/reviews`, {
        rating,
        title: reviewTitle,
        comment: reviewComment,
      });
      showToast('Your review has been submitted!');
      setReviewTitle('');
      setReviewComment('');
      loadProduct();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleDeleteReview(reviewId) {
    try {
      await api.delete(`/products/${product._id}/reviews/${reviewId}`);
      showToast('Review deleted.');
      loadProduct();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  }

  if (loading) return <LoadingSpinner fullPage label="Loading product details..." />;
  if (error || !product) {
    return (
      <div className="container-page py-12">
        <ErrorState message={error || 'Product not found.'} onRetry={loadProduct} />
      </div>
    );
  }

  const saved = isWishlisted(product._id);
  const outOfStock = product.stock < 1;
  const discount = product.discountPercent || getDiscountPercent(product.mrp, product.price);
  const savings = Math.max(0, product.mrp - product.price);

  return (
    <div className="container-page py-6 sm:py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/products" className="hover:text-brand-600">Products</Link>
        {product.category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              to={`/products?category=${product.category.slug}`}
              className="hover:text-brand-600"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-semibold text-slate-800">{product.name}</span>
      </nav>

      {/* Main split */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Image gallery */}
        <div className="lg:col-span-6">
          <div className="card-surface overflow-hidden p-3 sm:p-4">
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100">
              <SmartImage
                src={product.images?.[activeImage]}
                alt={product.name}
                loading="eager"
                className="h-full w-full object-cover"
              />
              {discount > 0 && (
                <span className="absolute left-4 top-4 rounded-xl bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow">
                  {discount}% OFF
                </span>
              )}
            </div>

            {product.images?.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      idx === activeImage
                        ? 'border-brand-600 ring-2 ring-brand-100'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SmartImage src={img} alt={`${product.name} view ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Purchase panel */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-700">
                {product.brand}
              </span>
              {product.isBestSeller && (
                <span className="rounded-lg bg-accent-50 px-2.5 py-1 text-xs font-bold text-accent-700">
                  Best Seller
                </span>
              )}
              <span className="text-xs text-slate-400">SKU: {product.sku}</span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <RatingStars rating={product.ratingsAverage} count={product.ratingsCount} size="md" showValue />
              <span className="text-slate-300">|</span>
              <span className="text-xs font-medium text-slate-500">
                {product.soldCount || 0}+ bought recently
              </span>
            </div>
          </div>

          {/* Price box */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate-900">
                {formatCurrency(product.price)}
              </span>
              {product.mrp > product.price && (
                <span className="text-lg text-slate-400 line-through">
                  {formatCurrency(product.mrp)}
                </span>
              )}
              {savings > 0 && (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                  Save {formatCurrency(savings)} ({discount}% off)
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-slate-500">Inclusive of all taxes (18% GST)</p>

            {/* Stock indicator */}
            <div className="mt-4 flex items-center gap-2 text-sm font-semibold">
              {outOfStock ? (
                <span className="text-rose-600">Out of Stock — Check back soon</span>
              ) : product.stock <= (product.lowStockThreshold || 8) ? (
                <span className="text-amber-600">Hurry! Only {product.stock} left in stock</span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> In Stock ({product.stock} available)
                </span>
              )}
            </div>

            {/* Quantity & CTAs */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                <button
                  type="button"
                  disabled={outOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-bold text-slate-900">{quantity}</span>
                <button
                  type="button"
                  disabled={outOfStock || quantity >= Math.min(product.stock, 20)}
                  onClick={() => setQuantity((q) => Math.min(product.stock, 20, q + 1))}
                  className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, quantity)}
                className="btn-primary flex-1 py-3"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleBuyNow}
                className="btn-accent flex-1 py-3"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                aria-label="Toggle wishlist"
                className={`flex h-11 w-11 items-center justify-center rounded-xl border transition ${
                  saved
                    ? 'border-rose-200 bg-rose-50 text-rose-500'
                    : 'border-slate-200 bg-white text-slate-500 hover:text-rose-500'
                }`}
              >
                <Heart className={`h-5 w-5 ${saved ? 'fill-rose-500' : ''}`} />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-brand-600" />
                <span>Free delivery on orders above ₹999</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Verified checkout & easy cancellation</span>
              </div>
            </div>
          </div>

          {/* Description & highlights */}
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">About this product</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{product.description}</p>
            </div>

            {product.highlights?.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-slate-900">Key Highlights</h3>
                <ul className="mt-2 space-y-1.5">
                  {product.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Specifications Table */}
      {product.specifications?.length > 0 && (
        <section className="card-surface mt-12 p-6">
          <h2 className="text-lg font-extrabold text-slate-900">Specifications</h2>
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <tbody>
                {product.specifications.map((spec, idx) => (
                  <tr
                    key={idx}
                    className={idx % 2 === 0 ? 'bg-slate-50/70' : 'bg-white'}
                  >
                    <th className="w-1/3 px-4 py-3 text-left font-semibold text-slate-600 sm:w-1/4">
                      {spec.key}
                    </th>
                    <td className="px-4 py-3 font-medium text-slate-900">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Ratings & Reviews */}
      <section className="card-surface mt-10 p-6">
        <h2 className="text-lg font-extrabold text-slate-900">Customer Reviews & Ratings</h2>

        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          {/* Summary + distribution */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl bg-slate-50 p-5 text-center">
              <p className="text-4xl font-extrabold text-slate-900">
                {(product.ratingsAverage || 0).toFixed(1)}
              </p>
              <div className="mt-2 flex justify-center">
                <RatingStars rating={product.ratingsAverage} size="md" />
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-500">
                Based on {reviews.length} review{reviews.length === 1 ? '' : 's'}
              </p>
            </div>

            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = distribution[star] || 0;
                const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
                return (
                  <div key={star} className="flex items-center gap-3 text-xs font-medium">
                    <span className="w-6 text-slate-600">{star}★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-slate-500">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Review list + form */}
          <div className="lg:col-span-8 space-y-6">
            <form onSubmit={handleReviewSubmit} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Write a Review</h3>
              <InteractiveStarPicker value={rating} onChange={setRating} />
              <input
                type="text"
                required
                minLength={3}
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Headline (e.g., Fantastic battery life!)"
                className="input-field"
              />
              <textarea
                required
                minLength={10}
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share what you liked or disliked about this product..."
                className="input-field resize-none"
              />
              <button type="submit" disabled={submittingReview} className="btn-primary">
                {submittingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </form>

            {reviews.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No reviews yet. Be the first to review this product!
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {reviews.map((rev) => (
                  <article key={rev._id} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <RatingStars rating={rev.rating} />
                          <span className="text-sm font-bold text-slate-900">{rev.title}</span>
                          {rev.isVerifiedPurchase && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" /> Verified Buyer
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          by <span className="font-semibold text-slate-700">{rev.user?.name || 'Customer'}</span> on{' '}
                          {formatDate(rev.createdAt)}
                        </p>
                      </div>
                      {(isAdmin || (user && rev.user?._id === user._id)) && (
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev._id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete review"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{rev.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-extrabold text-slate-900">Similar Products You May Like</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
