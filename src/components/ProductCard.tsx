import { useState } from 'react';
import { Heart, Star, ShoppingBag, Eye } from 'lucide-react';
import type { Product } from '@/types';
import { naira } from '@/data';
import { useStore } from '@/store';
import { getProductPlaceholderImage, replaceBrokenImage } from '@/lib/productImages';

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isInWishlist, openProduct } = useStore();
  const [imageFailed, setImageFailed] = useState(false);
  const wished = isInWishlist(product.id);
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <div className="group relative bg-white rounded-2xl border border-stone-200 overflow-hidden hover:shadow-lg transition-all duration-300">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {product.isNew && (
          <span className="px-2.5 py-1 bg-emerald-600 text-white text-[10px] font-bold rounded-full uppercase tracking-wide">
            New
          </span>
        )}
        {product.isBestseller && (
          <span className="px-2.5 py-1 bg-yellow-500 text-white text-[10px] font-bold rounded-full uppercase tracking-wide">
            Bestseller
          </span>
        )}
        {discount > 0 && (
          <span className="px-2.5 py-1 bg-black text-yellow-400 text-[10px] font-bold rounded-full">
            -{discount}%
          </span>
        )}
      </div>

      {/* Wishlist */}
      <button
        onClick={() => toggleWishlist(product.id)}
        className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 backdrop-blur flex items-center justify-center shadow-sm hover:shadow-md transition-all"
        aria-label="Toggle wishlist"
      >
        <Heart
          className={`w-4.5 h-4.5 transition-colors ${wished ? 'fill-green-600 text-green-600' : 'text-stone-600'}`}
        />
      </button>

      {/* Image */}
      <div className="relative">
        <button
          onClick={() => openProduct(product)}
          className="block w-full aspect-square overflow-hidden bg-stone-50"
        >
          <img
            src={product.image}
            alt={product.name}
            onError={(event) => {
              setImageFailed(true);
              replaceBrokenImage(event.currentTarget, getProductPlaceholderImage(product.type));
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </button>
        {!imageFailed && product.imageAttribution && (
          <a
            href={product.imageAttribution.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-2 left-2 z-10 rounded-md bg-white/90 px-2 py-1 text-[9px] text-stone-700 hover:text-green-700"
          >
            {product.imageAttribution.source} · {product.imageAttribution.license}
          </a>
        )}
      </div>

      {/* Info */}
      <div className="p-3 sm:p-4">
        <div className="text-[10px] sm:text-xs font-medium text-green-600 uppercase tracking-wide mb-1">
          {product.brand}
        </div>
        <button
          onClick={() => openProduct(product)}
          className="block text-left w-full"
        >
          <h3 className="text-xs sm:text-sm font-medium text-stone-900 line-clamp-2 leading-snug mb-2 hover:text-green-600 transition-colors">
            {product.name}
          </h3>
        </button>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2 sm:mb-3">
          <Star className="w-3 h-3.5 sm:w-3.5 sm:h-3.5 fill-yellow-400 text-yellow-400" />
          <span className="text-xs font-medium text-stone-700">{product.rating}</span>
          <span className="text-xs text-stone-400">({product.reviewCount})</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mb-2 sm:mb-3">
          <span className="text-sm sm:text-base font-bold text-stone-900">{naira(product.price)}</span>
          {product.originalPrice && (
            <span className="text-sm text-stone-400 line-through">{naira(product.originalPrice)}</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => addToCart(product)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2 sm:px-3 py-2 sm:py-2.5 bg-stone-900 text-white text-xs sm:text-sm font-medium rounded-lg hover:bg-green-600 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Add to bag</span>
            <span className="sm:hidden">Add</span>
          </button>
          <button
            onClick={() => openProduct(product)}
            className="px-2 sm:px-3 py-2 sm:py-2.5 border border-stone-300 rounded-lg text-stone-600 hover:border-stone-900 hover:text-stone-900 transition-colors"
            aria-label="Quick view"
          >
            <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
