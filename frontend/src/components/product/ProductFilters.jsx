import { Star, SlidersHorizontal, RotateCcw } from 'lucide-react';

export function ProductFilters({
  categories = [],
  filters,
  onChange,
  onReset,
}) {
  return (
    <aside className="card-surface p-5 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-brand-600" />
          <h2 className="text-sm font-bold text-slate-900">Filters</h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Category</h3>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            onClick={() => onChange({ category: 'all', page: 1 })}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
              !filters.category || filters.category === 'all'
                ? 'bg-brand-50 text-brand-700 font-bold'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => onChange({ category: cat.slug, page: 1 })}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                filters.category === cat.slug
                  ? 'bg-brand-50 text-brand-700 font-bold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs text-slate-400">{cat.productCount ?? ''}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Price Range (₹)</h3>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => onChange({ minPrice: e.target.value, page: 1 })}
            className="input-field py-2 text-xs"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => onChange({ maxPrice: e.target.value, page: 1 })}
            className="input-field py-2 text-xs"
          />
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {[
            { label: 'Under ₹1k', min: '', max: '1000' },
            { label: '₹1k - ₹3k', min: '1000', max: '3000' },
            { label: '₹3k - ₹10k', min: '3000', max: '10000' },
            { label: '₹10k+', min: '10000', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onChange({ minPrice: preset.min, maxPrice: preset.max, page: 1 })}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Rating */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Customer Rating</h3>
        <div className="mt-3 space-y-1.5">
          {[4, 3, 2].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() =>
                onChange({
                  minRating: String(filters.minRating) === String(rating) ? '' : String(rating),
                  page: 1,
                })
              }
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                String(filters.minRating) === String(rating)
                  ? 'bg-amber-50 text-amber-800 font-bold border border-amber-200'
                  : 'text-slate-600 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {rating}★ & above
            </button>
          ))}
        </div>
      </div>

      {/* Stock toggle */}
      <label className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
        <span className="text-sm font-semibold text-slate-700">In Stock Only</span>
        <input
          type="checkbox"
          checked={filters.inStock === 'true'}
          onChange={(e) => onChange({ inStock: e.target.checked ? 'true' : '', page: 1 })}
          className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
        />
      </label>
    </aside>
  );
}
