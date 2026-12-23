import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Flame, Tag, Zap } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { CategoryStrip } from '../components/home/CategoryStrip';
import { ProductCard } from '../components/product/ProductCard';
import { ProductGridSkeleton } from '../components/common/LoadingSpinner';
import { ErrorState } from '../components/common/ErrorState';

export function HomePage() {
  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadHomeData() {
    setLoading(true);
    setError('');
    try {
      const [catRes, trendRes, bestRes] = await Promise.all([
        api.get('/categories'),
        api.get('/products', { params: { trending: true, limit: 4 } }),
        api.get('/products', { params: { bestSeller: true, limit: 8 } }),
      ]);
      setCategories(catRes.data.categories || []);
      setTrending(trendRes.data.products || []);
      setBestSellers(bestRes.data.products || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load storefront products.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHomeData();
  }, []);

  return (
    <div>
      <HeroCarousel />

      {error ? (
        <div className="container-page mt-10">
          <ErrorState
            title="Could not connect to the Khareedo.com backend"
            message={error}
            onRetry={loadHomeData}
          />
        </div>
      ) : (
        <>
          <CategoryStrip categories={categories} />

          {/* Trending Deals */}
          <section className="container-page mt-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-600">
                  <Flame className="h-4 w-4" /> Hot Right Now
                </span>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                  Trending Products
                </h2>
              </div>
              <Link
                to="/products?trending=true"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                Explore all deals <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6">
              {loading ? (
                <ProductGridSkeleton count={4} />
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                  {trending.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Split promotional offer banners */}
          <section className="container-page mt-14 grid gap-5 md:grid-cols-2">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 to-brand-950 p-8 text-white shadow-card">
              <div className="absolute -bottom-10 -right-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
                <Tag className="h-3.5 w-3.5" /> Coupon Offer
              </span>
              <h3 className="mt-4 text-2xl font-extrabold">Save up to ₹2,000</h3>
              <p className="mt-2 max-w-sm text-sm text-indigo-100">
                Apply <span className="font-bold text-white">BIGSAVE15</span> at checkout on orders
                above ₹2,999 for 15% instant savings.
              </p>
              <Link
                to="/products?sort=discount"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-900 transition hover:bg-indigo-50"
              >
                Shop Top Discounts <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent-500 to-rose-600 p-8 text-white shadow-card">
              <div className="absolute -bottom-10 -right-10 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                <Zap className="h-3.5 w-3.5" /> Fast Checkout
              </span>
              <h3 className="mt-4 text-2xl font-extrabold">Free Express Shipping</h3>
              <p className="mt-2 max-w-sm text-sm text-orange-50">
                Enjoy zero delivery charges on orders above ₹999, real-time stock reservation, and
                easy order tracking.
              </p>
              <Link
                to="/products?sort=rating"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-900"
              >
                Top Rated Picks <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>

          {/* Best Sellers */}
          <section className="container-page mt-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
                  <Award className="h-4 w-4" /> Customer Favorites
                </span>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                  Best Sellers
                </h2>
              </div>
              <Link
                to="/products?bestSeller=true"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                View all best sellers <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6">
              {loading ? (
                <ProductGridSkeleton count={8} />
              ) : (
                <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                  {bestSellers.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
