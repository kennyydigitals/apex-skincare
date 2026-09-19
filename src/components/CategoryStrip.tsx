import {
  Droplets,
  Sun,
  Sparkles,
  Shield,
  Flower2,
  Leaf,
  ArrowRight,
} from 'lucide-react';
import { brands } from '@/data';

const categories = [
  { icon: Droplets, label: 'Cleansers', filter: { type: 'productType', value: 'Cleansers' } },
  { icon: Sparkles, label: 'Serums', filter: { type: 'productType', value: 'Serums' } },
  { icon: Shield, label: 'Moisturizers', filter: { type: 'productType', value: 'Moisturizers' } },
  { icon: Sun, label: 'Sunscreen', filter: { type: 'productType', value: 'Sunscreen' } },
  { icon: Flower2, label: 'Toners', filter: { type: 'productType', value: 'Toners' } },
  { icon: Leaf, label: 'Exfoliants', filter: { type: 'productType', value: 'Exfoliants' } },
];

export default function CategoryStrip({ onNavigate }: { onNavigate: (filter: { type: string; value: string }) => void }) {
  return (
    <section className="bg-white py-12 border-b border-stone-100">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.label}
                onClick={() => onNavigate(cat.filter)}
                className="group flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-stone-50 transition-colors"
              >
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-50 to-yellow-50 flex items-center justify-center group-hover:from-green-100 group-hover:to-yellow-100 transition-colors">
                  <Icon className="w-6 h-6 text-green-600" />
                </div>
                <span className="text-sm font-medium text-stone-700 group-hover:text-green-600 transition-colors">
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function BrandStrip({ onNavigate }: { onNavigate: (filter: { type: string; value: string }) => void }) {
  return (
    <section className="bg-stone-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-stone-900">Shop by brand</h2>
          <button
            onClick={() => onNavigate({ type: 'all', value: '' })}
            className="inline-flex items-center gap-1 text-sm font-medium text-green-600 hover:text-green-700"
          >
            View all
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {brands.slice(0, 16).map((b) => (
            <button
              key={b.name}
              onClick={() => onNavigate({ type: 'brand', value: b.name })}
              className="aspect-square bg-white rounded-xl border border-stone-200 flex flex-col items-center justify-center p-4 hover:border-green-300 hover:shadow-md transition-all group"
            >
              <span className="text-sm font-semibold text-stone-700 group-hover:text-green-600 transition-colors text-center">
                {b.name}
              </span>
              <span className="text-[10px] text-stone-400 mt-1">{b.country}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
