import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { SmartImage } from '../common/SmartImage';

const SLIDES = [
  {
    id: 'mobiles',
    badge: 'Big Saving Days',
    title: '5G Smartphones at Unbeatable Prices.',
    subtitle:
      'Flagship AMOLED displays, OIS cameras, and blazing 67W charging with instant coupon discounts & K-Assured delivery.',
    ctaLabel: 'Shop Mobiles',
    ctaTo: '/products?category=mobiles',
    secondaryLabel: 'Trending Deals',
    secondaryTo: '/products?trending=true',
    coupon: 'Use KHAREEDO10 for extra 10% off',
    image:
      'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=1200&q=85',
    bg: 'from-brand-950 via-brand-900 to-indigo-900',
  },
  {
    id: 'fashion',
    badge: 'New Season Drop',
    title: 'Effortless Style, Built to Move.',
    subtitle:
      'Breathable knit sneakers, heavyweight organic overshirts, and minimalist backpacks designed for campus and city life.',
    ctaLabel: 'Explore Fashion',
    ctaTo: '/products?category=fashion',
    secondaryLabel: 'Best Sellers',
    secondaryTo: '/products?bestSeller=true',
    coupon: 'Use KHAREEDO200 for ₹200 off orders above ₹1,499',
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85',
    bg: 'from-slate-950 via-slate-900 to-orange-900',
  },
  {
    id: 'home',
    badge: 'Living & Workspace',
    title: 'Curate a Space You Love.',
    subtitle:
      'Warm minimalist LED desk lamps, artisan pour-over coffee kits, and hotel-grade cotton bedding delivered to your door.',
    ctaLabel: 'Shop Home & Living',
    ctaTo: '/products?category=home-living',
    secondaryLabel: 'Browse All',
    secondaryTo: '/products',
    coupon: 'Free Express Delivery on orders above ₹999',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=85',
    bg: 'from-slate-900 via-teal-950 to-emerald-900',
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(id);
  }, []);

  const slide = SLIDES[active];

  return (
    <section className="container-page pt-6">
      <div
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${slide.bg} text-white shadow-hover transition-colors duration-700`}
      >
        {/* Decorative glows */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-brand-500/25 blur-3xl" />

        <div className="relative grid items-center gap-8 px-6 py-10 sm:px-10 md:grid-cols-12 md:py-14 lg:px-14">
          <div className="md:col-span-7 animate-fade-in-up" key={slide.id}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-accent-300 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              {slide.badge}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              {slide.title}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {slide.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to={slide.ctaTo} className="btn-accent px-6 py-3 text-sm">
                {slide.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={slide.secondaryTo}
                className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                {slide.secondaryLabel}
              </Link>
            </div>

            <p className="mt-5 text-xs font-medium text-slate-300">{slide.coupon}</p>
          </div>

          <div className="md:col-span-5 flex justify-center">
            <div className="relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-white/5 shadow-2xl">
              <SmartImage
                src={slide.image}
                alt={slide.title}
                loading="eager"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Navigation controls */}
        <button
          type="button"
          onClick={() => setActive((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/15 p-2 text-white backdrop-blur-md transition hover:bg-white/30 sm:block"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setActive((prev) => (prev + 1) % SLIDES.length)}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/15 p-2 text-white backdrop-blur-md transition hover:bg-white/30 sm:block"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Dots */}
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === active ? 'w-7 bg-accent-400' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
