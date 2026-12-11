import { useState, useMemo } from 'react';
import { X, Search, TrendingUp } from 'lucide-react';
import { useStore } from '@/store';
import { products, naira } from '@/data';
import { getProductPlaceholderImage, replaceBrokenImage } from '@/lib/productImages';

const trending = ['Niacinamide', 'Snail Mucin', 'Sunscreen', 'Vitamin C', 'Acne', 'Retinol'];

export default function SearchOverlay({ onNavigate }: { onNavigate: (filter: { type?: string; value?: string }) => void }) {
  const { isSearchOpen, closeSearch, openProduct, setSearchQuery, searchQuery } = useStore();
  const [localQuery, setLocalQuery] = useState('');

  const results = useMemo(() => {
    if (!localQuery.trim()) return [];
    const q = localQuery.toLowerCase();
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.type.toLowerCase().includes(q) ||
          p.keyIngredients.some((i) => i.toLowerCase().includes(q)) ||
          p.skinConcerns.some((c) => c.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [localQuery]);

  const handleClose = () => {
    closeSearch();
    setLocalQuery('');
    setSearchQuery('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!localQuery.trim()) return;
    onNavigate({ type: 'search', value: localQuery.trim() });
    handleClose();
  };

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40 animate-overlay-in" onClick={handleClose} />
      <div className="absolute top-0 left-0 right-0 bg-white shadow-xl animate-fade-in-up">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-stone-900">Search</h2>
            <button onClick={handleClose} className="p-2 -mr-1 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
            <input
              autoFocus
              type="text"
              value={localQuery}
              onChange={(e) => {
                setLocalQuery(e.target.value);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search for products, brands, ingredients..."
              className="w-full pl-12 pr-28 py-4 bg-stone-50 border border-stone-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
            >
              Search
            </button>
          </form>

          {!localQuery.trim() && (
            <div className="mt-6">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-stone-400" />
                <span className="text-sm font-medium text-stone-500">Trending searches</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {trending.map((t) => (
                  <button
                    key={t}
                    onClick={() => setLocalQuery(t)}
                    className="px-4 py-2 bg-stone-100 text-stone-700 text-sm rounded-full hover:bg-green-100 hover:text-green-700 transition-colors"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {localQuery.trim() && (
            <div className="mt-4 space-y-2 max-h-[60vh] overflow-y-auto">
              {results.length === 0 ? (
                <p className="text-sm text-stone-500 py-8 text-center">No results for "{localQuery}"</p>
              ) : (
                <>
                  <button
                    onClick={handleSubmit}
                    className="w-full text-left px-3 py-2.5 mb-1 text-sm font-medium text-green-600 hover:text-green-700"
                  >
                    View all {results.length} result{results.length !== 1 ? 's' : ''} for "{localQuery}" →
                  </button>
                  {results.map((p) => (
                    <div key={p.id} className="rounded-xl hover:bg-stone-50 transition-colors">
                      <button
                        onClick={() => { openProduct(p); handleClose(); }}
                        className="flex items-center gap-4 w-full p-3 text-left"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          onError={(event) => replaceBrokenImage(event.currentTarget, getProductPlaceholderImage(p.type))}
                          className="w-14 h-14 rounded-lg object-cover bg-stone-100"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-green-600 font-medium">{p.brand}</div>
                          <div className="text-sm font-medium text-stone-900 line-clamp-1">{p.name}</div>
                        </div>
                        <span className="text-sm font-bold text-stone-900">{naira(p.price)}</span>
                      </button>
                      {p.imageAttribution && (
                        <a
                          href={p.imageAttribution.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-[4.75rem] mb-2 inline-block text-[10px] text-stone-500 underline hover:text-green-700"
                        >
                          {p.imageAttribution.source} · {p.imageAttribution.license}
                        </a>
                      )}
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
