import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, SearchX } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { ProductCard } from '../components/product/ProductCard';
import { ProductFilters } from '../components/product/ProductFilters';
import { ProductGridSkeleton } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const filters = {
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || 'all',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    inStock: searchParams.get('inStock') || '',
    trending: searchParams.get('trending') || '',
    bestSeller: searchParams.get('bestSeller') || '',
    sort: searchParams.get('sort') || 'popular',
    page: Number(searchParams.get('page')) || 1,
  };

  useEffect(() => {
    api
      .get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 12, sort: filters.sort, page: filters.page };
      if (filters.search) params.search = filters.search;
      if (filters.category && filters.category !== 'all') params.category = filters.category;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.minRating) params.minRating = filters.minRating;
      if (filters.inStock) params.inStock = filters.inStock;
      if (filters.trending) params.trending = filters.trending;
      if (filters.bestSeller) params.bestSeller = filters.bestSeller;

      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
      setPagination(data.pagination || { page: 1, limit: 12, total: 0, pages: 0 });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [
    filters.search,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.minRating,
    filters.inStock,
    filters.trending,
    filters.bestSeller,
    filters.sort,
    filters.page,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  function updateFilters(patch) {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === '' || value === null || value === undefined || value === 'all') {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  }

  function resetFilters() {
    setSearchParams({});
  }

  const pageHeading = filters.search
    ? `Results for "${filters.search}"`
    : filters.trending === 'true'
    ? 'Trending Deals'
    : filters.bestSeller === 'true'
    ? 'Best Sellers'
    : filters.category !== 'all'
    ? categories.find((c) => c.slug === filters.category)?.name || 'Category Products'
    : 'All Products';

  return (
    <div className="container-page py-8">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {pageHeading}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing {products.length} of {pagination.total} products
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="btn-secondary lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          <select
            value={filters.sort}
            onChange={(e) => updateFilters({ sort: e.target.value, page: 1 })}
            aria-label="Sort products"
            className="input-field w-auto min-w-[180px] py-2.5 text-sm font-medium"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
      </div>

      {/* Active filter pills */}
      {(filters.search || filters.trending || filters.bestSeller || filters.minRating || filters.minPrice || filters.maxPrice) && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {filters.search && (
            <button
              type="button"
              onClick={() => updateFilters({ search: '', page: 1 })}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
            >
              Search: {filters.search} <X className="h-3.5 w-3.5" />
            </button>
          )}
          {filters.trending === 'true' && (
            <button
              type="button"
              onClick={() => updateFilters({ trending: '', page: 1 })}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700"
            >
              Trending <X className="h-3.5 w-3.5" />
            </button>
          )}
          {filters.bestSeller === 'true' && (
            <button
              type="button"
              onClick={() => updateFilters({ bestSeller: '', page: 1 })}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700"
            >
              Best Sellers <X className="h-3.5 w-3.5" />
            </button>
          )}
          {filters.minRating && (
            <button
              type="button"
              onClick={() => updateFilters({ minRating: '', page: 1 })}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700"
            >
              {filters.minRating}★+ <X className="h-3.5 w-3.5" />
            </button>
          )}
          {(filters.minPrice || filters.maxPrice) && (
            <button
              type="button"
              onClick={() => updateFilters({ minPrice: '', maxPrice: '', page: 1 })}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
            >
              ₹{filters.minPrice || '0'} – ₹{filters.maxPrice || 'Any'} <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Main grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-32">
            <ProductFilters
              categories={categories}
              filters={filters}
              onChange={updateFilters}
              onReset={resetFilters}
            />
          </div>
        </div>

        <div className="lg:col-span-9">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchProducts} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No matching products found"
              description="Try adjusting your search keywords, clearing filters, or browsing another category."
              actionLabel="Clear All Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => updateFilters({ page: pagination.page - 1 })}
                    className="btn-secondary px-4 py-2 text-xs"
                  >
                    Previous
                  </button>
                  <span className="px-3 text-sm font-semibold text-slate-600">
                    Page {pagination.page} of {pagination.pages}
                  </span>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.pages}
                    onClick={() => updateFilters({ page: pagination.page + 1 })}
                    className="btn-secondary px-4 py-2 text-xs"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-slate-50 p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-base font-bold text-slate-900">Filter Products</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ProductFilters
              categories={categories}
              filters={filters}
              onChange={(patch) => {
                updateFilters(patch);
                setMobileFilterOpen(false);
              }}
              onReset={() => {
                resetFilters();
                setMobileFilterOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
