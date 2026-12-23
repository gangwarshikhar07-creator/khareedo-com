import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SmartImage } from '../common/SmartImage';

export function CategoryStrip({ categories = [] }) {
  if (categories.length === 0) return null;

  return (
    <section className="container-page mt-12">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Shop by Category
          </h2>
          <p className="mt-1 text-sm text-slate-500">Explore curated essentials across every department</p>
        </div>
        <Link
          to="/products"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-6 flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {categories.map((cat) => (
          <Link
            key={cat._id}
            to={`/products?category=${cat.slug}`}
            className="group min-w-[125px] sm:min-w-0 shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2.5 text-center transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-hover"
          >
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
              <SmartImage
                src={cat.image}
                alt={cat.name}
                label={cat.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <p className="mt-2.5 truncate text-sm font-bold text-slate-900 group-hover:text-brand-600">
              {cat.name}
            </p>
            <p className="text-[11px] font-medium text-slate-400">
              {cat.productCount || 0} products
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
