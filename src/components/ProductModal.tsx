import { useState } from 'react';
import { X, Star, Heart, ShoppingBag, Minus, Plus, Truck, ShieldCheck, RotateCcw, Check } from 'lucide-react';
import { useStore } from '@/store';
import { naira, products as allProducts } from '@/data';
import type { Product } from '@/types';
import ProductCard from './ProductCard';
import { getProductPlaceholderImage, replaceBrokenImage } from '@/lib/productImages';

export default function ProductModal({ product }: { product: Product }) {
  const { closeProduct, addToCart, toggleWishlist, isInWishlist, openProduct } = useStore();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<'description' | 'ingredients' | 'reviews'>('description');
  const [added, setAdded] = useState(false);
  const [failedImage, setFailedImage] = useState<string | null>(null);

  if (!product) return null;

  const wished = isInWishlist(product.id);
  const related = allProducts
    .filter((p) => p.id !== product.id && (p.brand === product.brand || p.type === product.type))
    .slice(0, 4);

  const handleAdd = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="absolute inset-0 bg-black/50 animate-overlay-in" onClick={closeProduct} />
      <div className="relative min-h-full flex items-start justify-center p-4 py-10">
        <div className="relative bg-white rounded-3xl shadow-2xl max-w-5xl w-full overflow-hidden animate-scale-in">
          <button
            onClick={closeProduct}
            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 backdrop-blur shadow-md flex items-center justify-center text-stone-600 hover:text-stone-900"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid md:grid-cols-2 gap-0">
            {/* Image */}
            <div className="aspect-square md:aspect-auto bg-stone-50 relative max-h-[60vh] md:max-h-none">
              <img
                src={product.image}
                alt={product.name}
                onError={(event) => {
                  setFailedImage(product.image);
                  replaceBrokenImage(event.currentTarget, getProductPlaceholderImage(product.type));
                }}
                className="w-full h-full object-cover"
              />
              {failedImage !== product.image && product.imageAttribution && (
                <a
                  href={product.imageAttribution.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-3 left-3 z-10 rounded-md bg-white/90 px-2 py-1 text-[10px] text-stone-700 hover:text-green-700"
                >
                  {product.imageAttribution.source} · {product.imageAttribution.license}
                </a>
              )}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                {product.isNew && <span className="px-2.5 py-1 bg-emerald-600 text-white text-[10px] font-bold rounded-full uppercase">New</span>}
                {product.isBestseller && <span className="px-2.5 py-1 bg-yellow-500 text-white text-[10px] font-bold rounded-full uppercase">Bestseller</span>}
              </div>
            </div>

            {/* Info */}
            <div className="p-5 sm:p-6 lg:p-8 flex flex-col max-h-[70vh] md:max-h-none overflow-y-auto md:overflow-visible">
              <div className="text-sm font-medium text-green-600 uppercase tracking-wide">{product.brand}</div>
              <h1 className="text-2xl font-bold text-stone-900 mt-1 leading-tight">{product.name}</h1>

              <div className="flex items-center gap-2 mt-3">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i <= Math.round(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-stone-300'}`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-stone-700">{product.rating}</span>
                <span className="text-sm text-stone-400">({product.reviewCount} reviews)</span>
              </div>

              <div className="flex items-center gap-3 mt-4">
                <span className="text-3xl font-bold text-stone-900">{naira(product.price)}</span>
                {product.originalPrice && (
                  <span className="text-lg text-stone-400 line-through">{naira(product.originalPrice)}</span>
                )}
              </div>

              <p className="text-sm text-stone-600 leading-relaxed mt-4">{product.description}</p>

              {/* Key ingredients */}
              <div className="mt-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-stone-400 mb-2">Key Ingredients</h4>
                <div className="flex flex-wrap gap-2">
                  {product.keyIngredients.map((ing) => (
                    <span key={ing} className="px-3 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              {/* Skin types */}
              {product.skinTypes.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-stone-400 mb-2">Suitable For</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.skinTypes.map((s) => (
                      <span key={s} className="px-3 py-1 bg-stone-100 text-stone-700 text-xs font-medium rounded-full">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock */}
              <div className="flex items-center gap-1.5 mt-4 text-sm">
                {product.stock > 0 ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-600 font-medium">In stock</span>
                    {product.stock < 10 && (
                      <span className="text-yellow-600 font-medium">— only {product.stock} left!</span>
                    )}
                  </>
                ) : (
                  <span className="text-green-600 font-medium">Out of stock</span>
                )}
              </div>

              {/* Quantity + Add */}
              <div className="flex flex-col sm:flex-row items-stretch gap-3 mt-6">
                <div className="flex items-center justify-center border border-stone-300 rounded-xl">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 text-stone-600 hover:text-stone-900">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-base font-medium w-12 text-center">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="p-3 text-stone-600 hover:text-stone-900">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={handleAdd}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-medium transition-colors ${
                    added ? 'bg-emerald-600 text-white' : 'bg-stone-900 text-white hover:bg-green-600'
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="w-5 h-5" />
                      Added!
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" />
                      Add to bag
                    </>
                  )}
                </button>
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className="p-3.5 border border-stone-300 rounded-xl text-stone-600 hover:border-green-600 transition-colors self-start sm:self-auto"
                >
                  <Heart className={`w-5 h-5 ${wished ? 'fill-green-600 text-green-600' : ''}`} />
                </button>
              </div>

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-stone-100">
                <div className="flex flex-col items-center text-center gap-1">
                  <Truck className="w-5 h-5 text-stone-500" />
                  <span className="text-[11px] text-stone-500">Fast delivery</span>
                </div>
                <div className="flex flex-col items-center text-center gap-1">
                  <ShieldCheck className="w-5 h-5 text-stone-500" />
                  <span className="text-[11px] text-stone-500">100% authentic</span>
                </div>
                <div className="flex flex-col items-center text-center gap-1">
                  <RotateCcw className="w-5 h-5 text-stone-500" />
                  <span className="text-[11px] text-stone-500">Easy returns</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-t border-stone-200 px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex gap-4 sm:gap-6 border-b border-stone-200 mb-5 overflow-x-auto scrollbar-hide">
              {(['description', 'ingredients', 'reviews'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`pb-3 text-sm font-medium capitalize border-b-2 transition-colors whitespace-nowrap ${
                    tab === t ? 'border-green-600 text-green-600' : 'border-transparent text-stone-500 hover:text-stone-900'
                  }`}
                >
                  {t === 'reviews' ? `Reviews (${product.reviewCount})` : t}
                </button>
              ))}
            </div>

            {tab === 'description' && (
              <div className="text-sm text-stone-600 leading-relaxed max-w-2xl">
                <p>{product.description}</p>
                {product.size && <p className="mt-3"><span className="font-semibold text-stone-900">Size:</span> {product.size}</p>}
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-stone-900 mb-2">Skin Concerns</h4>
                  <div className="flex flex-wrap gap-2">
                    {product.skinConcerns.length > 0 ? product.skinConcerns.map((c) => (
                      <span key={c} className="px-3 py-1 bg-stone-100 text-stone-700 text-xs rounded-full">{c}</span>
                    )) : <span className="text-stone-400 text-xs">N/A</span>}
                  </div>
                </div>
              </div>
            )}

            {tab === 'ingredients' && (
              <div className="text-sm text-stone-600 leading-relaxed max-w-2xl">
                <h4 className="font-semibold text-stone-900 mb-2">Active Ingredients</h4>
                <div className="flex flex-wrap gap-2 mb-4">
                  {product.ingredients.length > 0 ? product.ingredients.map((ing) => (
                    <span key={ing} className="px-3 py-1.5 bg-green-50 text-green-700 text-xs font-medium rounded-full">{ing}</span>
                  )) : <span className="text-stone-400">No active ingredients listed</span>}
                </div>
                <h4 className="font-semibold text-stone-900 mb-2">Key Ingredients</h4>
                <ul className="space-y-1">
                  {product.keyIngredients.map((ing) => (
                    <li key={ing} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600" />
                      {ing}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === 'reviews' && (
              <div className="space-y-4 max-w-2xl">
                <div className="flex items-center gap-4 sm:gap-6 pb-4 border-b border-stone-100">
                  <div className="text-center shrink-0">
                    <div className="text-3xl sm:text-4xl font-bold text-stone-900">{product.rating}</div>
                    <div className="flex items-center gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star key={i} className={`w-4 h-4 ${i <= Math.round(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-stone-300'}`} />
                      ))}
                    </div>
                    <div className="text-xs text-stone-500 mt-1">{product.reviewCount} reviews</div>
                  </div>
                </div>
                {product.reviews.map((review) => (
                  <div key={review.id} className="border-b border-stone-100 pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center text-xs font-bold text-stone-600">
                        {review.author.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-stone-900">{review.author}</div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star key={i} className={`w-3 h-3 ${i <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-stone-300'}`} />
                          ))}
                          <span className="text-xs text-stone-400 ml-1">{review.date}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-sm font-medium text-stone-900 mt-2">{review.title}</div>
                    <p className="text-sm text-stone-600 mt-1">{review.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Related */}
          {related.length > 0 && (
            <div className="px-4 sm:px-6 lg:px-8 pb-8">
              <h3 className="text-lg font-bold text-stone-900 mb-4">You may also like</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
