import { useMemo, useState } from 'react';
import { SlidersHorizontal, X, Star, Search } from 'lucide-react';
import { brands } from '@/data';
import ProductCard from './ProductCard';
import type { Product, ProductType, SkinType, SkinConcern, Ingredient } from '@/types';

type SortOption = 'featured' | 'price-low' | 'price-high' | 'rating' | 'newest';

interface FilterState {
  type?: string;
  value?: string;
}

const productTypes: ProductType[] = [
  'Cleansers', 'Cleansing Oils', 'Exfoliants', 'Toners', 'Toner Pads',
  'Serums', 'Treatment Products', 'Moisturizers', 'Eye Cream', 'Sunscreen',
  'Sheet Masks', 'Body Care', 'Lip Care', 'Perfumes', 'Other',
];
const skinTypes: SkinType[] = ['Oily Skin', 'Dry Skin', 'Combination Skin', 'Normal Skin', 'Sensitive Skin', 'Dull Skin'];
const skinConcerns: SkinConcern[] = ['Anti-Aging', 'Brightening', 'Dry Skin Care', 'Large Pores', 'Acne & Blemishes', 'Hyperpigmentation', 'Eczema Prone Skin', 'Oil Control'];
const ingredients: Ingredient[] = ['Niacinamide', 'Vitamin C', 'Hyaluronic Acid', 'Retinol', 'Salicylic Acid', 'Ceramide', 'Snail Mucin', 'Tea Tree', 'Kojic Acid', 'Glycolic Acid'];

export default function ProductGrid({ products, initialFilter }: { products: Product[]; initialFilter: FilterState }) {
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Record<string, Set<string>>>({
    productType: new Set(initialFilter.type === 'productType' && initialFilter.value ? [initialFilter.value] : []),
    skinType: new Set(initialFilter.type === 'skinType' && initialFilter.value ? [initialFilter.value] : []),
    skinConcern: new Set(initialFilter.type === 'skinConcern' && initialFilter.value ? [initialFilter.value] : []),
    ingredient: new Set(),
    brand: new Set(initialFilter.type === 'brand' && initialFilter.value ? [initialFilter.value] : []),
  });
  const [onlyOnSale, setOnlyOnSale] = useState(initialFilter.type === 'sale');
  const [onlyNew, setOnlyNew] = useState(initialFilter.type === 'new');
  const [onlyBestsellers, setOnlyBestsellers] = useState(initialFilter.type === 'bestsellers');
  const [searchQuery, setSearchQuery] = useState(initialFilter.type === 'search' ? initialFilter.value ?? '' : '');
  const [minRating, setMinRating] = useState(0);
  const productBrands = [...new Set([...brands.map((brand) => brand.name), ...products.map((product) => product.brand)])].sort();

  const toggleFilter = (category: string, value: string) => {
    setActiveFilters((prev) => {
      const next = { ...prev, [category]: new Set(prev[category]) };
      if (next[category].has(value)) next[category].delete(value);
      else next[category].add(value);
      return next;
    });
  };

  const clearAll = () => {
    setActiveFilters({
      productType: new Set(),
      skinType: new Set(),
      skinConcern: new Set(),
      ingredient: new Set(),
      brand: new Set(),
    });
    setOnlyOnSale(false);
    setOnlyNew(false);
    setOnlyBestsellers(false);
    setMinRating(0);
    setSearchQuery('');
  };

  const filtered = useMemo(() => {
    let result = products.filter((p) => {
      if (activeFilters.productType.size > 0 && !activeFilters.productType.has(p.type)) return false;
      if (activeFilters.skinType.size > 0 && !p.skinTypes.some((s) => activeFilters.skinType.has(s))) return false;
      if (activeFilters.skinConcern.size > 0 && !p.skinConcerns.some((s) => activeFilters.skinConcern.has(s))) return false;
      if (activeFilters.ingredient.size > 0 && !p.ingredients.some((i) => activeFilters.ingredient.has(i))) return false;
      if (activeFilters.brand.size > 0 && !activeFilters.brand.has(p.brand)) return false;
      if (onlyOnSale && !p.originalPrice) return false;
      if (onlyNew && !p.isNew) return false;
      if (onlyBestsellers && !p.isBestseller) return false;
      if (minRating > 0 && p.rating < minRating) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.type.toLowerCase().includes(q) ||
          p.keyIngredients.some((i) => i.toLowerCase().includes(q)) ||
          p.skinConcerns.some((c) => c.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });

    switch (sortBy) {
      case 'price-low':
        result = [...result].sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result = [...result].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result = [...result].sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        result = [...result].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
        break;
    }
    return result;
  }, [products, activeFilters, onlyOnSale, onlyNew, onlyBestsellers, minRating, sortBy, searchQuery]);

  const activeCount =
    activeFilters.productType.size +
    activeFilters.skinType.size +
    activeFilters.skinConcern.size +
    activeFilters.ingredient.size +
    activeFilters.brand.size +
    (onlyOnSale ? 1 : 0) +
    (onlyNew ? 1 : 0) +
    (onlyBestsellers ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const FilterSection = ({ title, category, options }: { title: string; category: string; options: string[] }) => (
    <div className="border-b border-stone-100 pb-4 mb-4">
      <h4 className="text-sm font-semibold text-stone-900 mb-3">{title}</h4>
      <div className="space-y-2">
        {options.map((opt) => (
          <label key={opt} className="flex items-center gap-2 cursor-pointer group">
            <input
              type="checkbox"
              checked={activeFilters[category]?.has(opt) ?? false}
              onChange={() => toggleFilter(category, opt)}
              className="w-4 h-4 rounded border-stone-300 text-green-600 focus:ring-green-500"
            />
            <span className="text-sm text-stone-600 group-hover:text-stone-900 transition-colors">{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <section id="shop" className="bg-stone-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">All products</h2>
            <p className="text-sm text-stone-500 mt-1">{filtered.length} products</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:flex-initial sm:hidden">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full pl-9 pr-4 py-2.5 border border-stone-300 rounded-lg text-sm font-medium text-stone-700 bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-700"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 border border-stone-300 rounded-lg text-sm font-medium text-stone-700 shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeCount > 0 && (
                <span className="bg-green-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {activeCount}
                </span>
              )}
            </button>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="flex-1 sm:flex-initial px-3 sm:px-4 py-2.5 border border-stone-300 rounded-lg text-sm font-medium text-stone-700 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar filters */}
          <aside className={`${showFilters ? 'fixed inset-0 z-50 bg-black/40 lg:bg-transparent animate-overlay-in' : 'hidden'} lg:block lg:relative lg:w-64 shrink-0`}>
            <div className={`${showFilters ? 'absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white overflow-y-auto p-6 animate-slide-in-left' : ''} lg:bg-transparent lg:p-0 lg:w-auto lg:static`}>
              {showFilters && (
                <div className="flex items-center justify-between mb-4 lg:hidden sticky top-0 bg-white pb-2 border-b border-stone-100">
                  <span className="font-semibold text-stone-900">Filters</span>
                  <button onClick={() => setShowFilters(false)} className="p-2 -mr-1 text-stone-600 rounded-lg hover:bg-stone-100">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 lg:sticky lg:top-24">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wide">Filters</h3>
                  {activeCount > 0 && (
                    <button onClick={clearAll} className="text-xs text-green-600 hover:text-green-700 font-medium">
                      Clear all
                    </button>
                  )}
                </div>

                <FilterSection title="Product Type" category="productType" options={productTypes} />
                <FilterSection title="Skin Type" category="skinType" options={skinTypes} />
                <FilterSection title="Skin Concern" category="skinConcern" options={skinConcerns} />
                <FilterSection title="Key Ingredients" category="ingredient" options={ingredients} />
                <FilterSection title="Brand" category="brand" options={productBrands} />

                <div className="border-b border-stone-100 pb-4 mb-4">
                  <h4 className="text-sm font-semibold text-stone-900 mb-3">Special</h4>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={onlyOnSale} onChange={(e) => setOnlyOnSale(e.target.checked)} className="w-4 h-4 rounded border-stone-300 text-green-600 focus:ring-green-500" />
                      <span className="text-sm text-stone-600">On sale</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} className="w-4 h-4 rounded border-stone-300 text-green-600 focus:ring-green-500" />
                      <span className="text-sm text-stone-600">New arrivals</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={onlyBestsellers} onChange={(e) => setOnlyBestsellers(e.target.checked)} className="w-4 h-4 rounded border-stone-300 text-green-600 focus:ring-green-500" />
                      <span className="text-sm text-stone-600">Bestsellers</span>
                    </label>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-stone-900 mb-3">Minimum Rating</h4>
                  <div className="space-y-2">
                    {[0, 4, 4.5, 4.8].map((r) => (
                      <label key={r} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="rating" checked={minRating === r} onChange={() => setMinRating(r)} className="w-4 h-4 text-green-600 focus:ring-green-500" />
                        <span className="text-sm text-stone-600 flex items-center gap-1">
                          {r === 0 ? 'All ratings' : (
                            <>
                              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                              {r}+ stars
                            </>
                          )}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Apply button on mobile */}
                {showFilters && (
                  <button
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden w-full mt-4 py-3 bg-green-600 text-white text-sm font-semibold rounded-xl hover:bg-green-700 transition-colors"
                  >
                    Show {filtered.length} results
                  </button>
                )}
              </div>
            </div>
          </aside>

          {/* Grid */}
          <div className="flex-1">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-lg font-medium text-stone-700">No products match your filters</p>
                <button onClick={clearAll} className="mt-4 text-green-600 hover:text-green-700 font-medium">
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
