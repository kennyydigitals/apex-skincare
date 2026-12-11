import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { brands } from '@/data';

const PAGE_SIZE = 8;

export default function BrandLogoCarousel({
  onNavigate,
}: {
  onNavigate: (filter: { type: string; value: string }) => void;
}) {
  const totalPages = Math.ceil(brands.length / PAGE_SIZE);
  const [page, setPage] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const next = useCallback(() => setPage((p) => (p + 1) % totalPages), [totalPages]);
  const prev = useCallback(() => setPage((p) => (p - 1 + totalPages) % totalPages), [totalPages]);

  useEffect(() => {
    if (paused) return;
    timerRef.current = setInterval(next, 4000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [paused, next]);

  const visible = brands.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return (
    <section
      className="py-14 bg-gradient-to-br from-[#e8f0e0] via-[#f0e8e0] to-[#e0e8f0]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-stone-500 mb-2">As featured in</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">Shop by brand</h2>
          <p className="text-sm text-stone-500 mt-1">Authentic products from the world's most trusted skincare houses</p>
        </div>

        <div className="relative">
          {/* Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
            {visible.map((brand, i) => {
              const initials = brand.name
                .split(/\s+/)
                .map((part) => part[0])
                .join('')
                .slice(0, 3)
                .toUpperCase();

              const palettes = [
                ['#fff7ed', '#fed7aa', '#9a5b00'],
                ['#f0fdf4', '#bbf7d0', '#166534'],
                ['#eff6ff', '#bfdbfe', '#1d4ed8'],
                ['#fdf2f8', '#fbcfe8', '#9d174d'],
                ['#f5f3ff', '#ddd6fe', '#6d28d9'],
                ['#ecfeff', '#a5f3fc', '#155e75'],
                ['#fef2f2', '#fecaca', '#b91c1c'],
                ['#f0f9ff', '#bae6fd', '#0f766e'],
              ];

              const [bg1, bg2, badgeText] = palettes[i % palettes.length];

              return (
                <button
                  key={`${brand.name}-${page}-${i}`}
                  onClick={() => onNavigate({ type: 'brand', value: brand.name })}
                  className="group min-h-40 rounded-2xl border border-white/50 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                  style={{
                    background: `linear-gradient(135deg, ${bg1} 0%, ${bg2} 100%)`,
                    animation: `fadeInUp 0.4s ease ${i * 50}ms both`,
                  }}
                >
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
                    <span
                      className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-white/80 text-lg font-black tracking-tight shadow-inner"
                      style={{
                        background: 'rgba(255,255,255,0.35)',
                        color: badgeText,
                      }}
                    >
                      <span>{initials || 'BR'}</span>
                      {brand.image && (
                        <img
                          src={brand.image}
                          alt={`${brand.name} logo`}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full bg-white object-contain"
                          onError={(event) => {
                            event.currentTarget.style.display = 'none';
                          }}
                        />
                      )}
                    </span>
                    <span className="text-base font-bold text-stone-900 sm:text-lg">{brand.name}</span>
                    <span className="text-[10px] leading-tight text-stone-600">
                      {brand.categories?.join(' · ')}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Arrows */}
          <button
            onClick={prev}
            aria-label="Previous brands"
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 sm:-translate-x-4 w-10 h-10 rounded-full bg-white shadow-md border border-stone-200 flex items-center justify-center text-stone-600 hover:bg-green-50 hover:text-green-700 hover:border-green-200 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={next}
            aria-label="Next brands"
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 sm:translate-x-4 w-10 h-10 rounded-full bg-white shadow-md border border-stone-200 flex items-center justify-center text-stone-600 hover:bg-green-50 hover:text-green-700 hover:border-green-200 transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Dots */}
        <div className="flex items-center justify-center gap-2 mt-8">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              aria-label={`Go to page ${i + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === page ? 'w-8 bg-green-600' : 'w-2 bg-stone-300 hover:bg-stone-400'
              }`}
            />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}
