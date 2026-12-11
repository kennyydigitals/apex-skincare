import { useState } from 'react';
import { X, ArrowRight, ArrowLeft, Sparkles, Check } from 'lucide-react';
import { products, naira } from '@/data';
import { useStore } from '@/store';
import type { SkinType, SkinConcern } from '@/types';
import { getProductPlaceholderImage, replaceBrokenImage } from '@/lib/productImages';

const skinTypes: SkinType[] = ['Oily Skin', 'Dry Skin', 'Combination Skin', 'Normal Skin', 'Sensitive Skin', 'Dull Skin'];
const concerns: SkinConcern[] = ['Anti-Aging', 'Brightening', 'Dry Skin Care', 'Large Pores', 'Acne & Blemishes', 'Hyperpigmentation', 'Eczema Prone Skin', 'Oil Control'];
const steps = ['concerns', 'skinType', 'budget', 'results'] as const;

export default function SkinQuiz({ onClose }: { onClose: () => void }) {
  const { openProduct, addToCart } = useStore();
  const [step, setStep] = useState(0);
  const [selectedConcerns, setSelectedConcerns] = useState<SkinConcern[]>([]);
  const [selectedSkinType, setSelectedSkinType] = useState<SkinType | null>(null);
  const [budget, setBudget] = useState(15000);

  const toggleConcern = (c: SkinConcern) => {
    setSelectedConcerns((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const recommendations = products
    .filter((p) => {
      let score = 0;
      if (selectedSkinType && p.skinTypes.includes(selectedSkinType)) score += 2;
      if (selectedConcerns.some((c) => p.skinConcerns.includes(c))) score += 3;
      if (p.price <= budget) score += 1;
      return score > 0;
    })
    .sort((a, b) => {
      let sa = 0, sb = 0;
      if (selectedSkinType && a.skinTypes.includes(selectedSkinType)) sa += 2;
      if (selectedSkinType && b.skinTypes.includes(selectedSkinType)) sb += 2;
      sa += selectedConcerns.filter((c) => a.skinConcerns.includes(c)).length * 3;
      sb += selectedConcerns.filter((c) => b.skinConcerns.includes(c)).length * 3;
      if (a.price <= budget) sa += 1;
      if (b.price <= budget) sb += 1;
      return sb - sa;
    })
    .slice(0, 4);

  const canProceed = step === 0 ? selectedConcerns.length > 0 : step === 1 ? !!selectedSkinType : true;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-50 animate-overlay-in">
      <div className="min-h-full flex flex-col max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-green-600" />
            <span className="text-base sm:text-lg font-bold text-stone-900">Find Your Routine</span>
          </div>
          <button onClick={onClose} className="p-2 -mr-1 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress */}
        {step < 3 && (
          <div className="flex gap-2 mb-8">
            {steps.slice(0, 3).map((_, i) => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? 'bg-green-600' : 'bg-stone-200'}`}
              />
            ))}
          </div>
        )}

        {/* Step 0: Concerns */}
        {step === 0 && (
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mb-2">What are your skin concerns?</h2>
            <p className="text-sm sm:text-stone-500 mb-4 sm:mb-6">Select all that apply</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
              {concerns.map((c) => {
                const active = selectedConcerns.includes(c);
                return (
                  <button
                    key={c}
                    onClick={() => toggleConcern(c)}
                    className={`relative p-4 rounded-2xl border-2 text-left transition-all ${
                      active ? 'border-green-600 bg-green-50' : 'border-stone-200 bg-white hover:border-stone-300'
                    }`}
                  >
                    {active && (
                      <span className="absolute top-3 right-3 w-5 h-5 bg-green-600 rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </span>
                    )}
                    <span className={`text-sm font-medium ${active ? 'text-green-700' : 'text-stone-700'}`}>{c}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 1: Skin type */}
        {step === 1 && (
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mb-2">What's your skin type?</h2>
            <p className="text-sm sm:text-stone-500 mb-4 sm:mb-6">Pick the one that best describes you</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
              {skinTypes.map((s) => {
                const active = selectedSkinType === s;
                return (
                  <button
                    key={s}
                    onClick={() => setSelectedSkinType(s)}
                    className={`p-4 rounded-2xl border-2 text-left transition-all ${
                      active ? 'border-green-600 bg-green-50' : 'border-stone-200 bg-white hover:border-stone-300'
                    }`}
                  >
                    <span className={`text-sm font-medium ${active ? 'text-green-700' : 'text-stone-700'}`}>{s}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Budget */}
        {step === 2 && (
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mb-2">What's your budget per product?</h2>
            <p className="text-sm sm:text-stone-500 mb-6 sm:mb-8">Drag to set your max price</p>
            <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-8">
              <div className="text-center mb-6">
                <span className="text-3xl sm:text-4xl font-bold text-green-600">{naira(budget)}</span>
              </div>
              <input
                type="range"
                min={3000}
                max={40000}
                step={1000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full accent-green-600"
              />
              <div className="flex justify-between text-xs text-stone-400 mt-2">
                <span>₦3,000</span>
                <span>₦40,000</span>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Results */}
        {step === 3 && (
          <div className="flex-1">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-green-100 rounded-full text-sm font-medium text-green-700 mb-4">
                <Sparkles className="w-4 h-4" />
                Your personalized routine
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900">Recommended for you</h2>
              <p className="text-stone-500 mt-1">
                Based on {selectedConcerns.length} concern{selectedConcerns.length !== 1 ? 's' : ''}
                {selectedSkinType && `, ${selectedSkinType}`}
              </p>
            </div>

            {recommendations.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-stone-500">No matches found. Try adjusting your answers.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recommendations.map((p, i) => (
                  <div key={p.id} className="flex gap-3 sm:gap-4 bg-white rounded-2xl border border-stone-200 p-3 sm:p-4">
                    <div className="text-xl sm:text-2xl font-bold text-stone-300 w-6 sm:w-8 text-center pt-2 shrink-0">{i + 1}</div>
                    <button onClick={() => openProduct(p)} className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                      <img
                        src={p.image}
                        alt={p.name}
                        onError={(event) => replaceBrokenImage(event.currentTarget, getProductPlaceholderImage(p.type))}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-green-600 font-medium">{p.brand}</div>
                      <button onClick={() => openProduct(p)} className="block text-left text-sm font-medium text-stone-900 line-clamp-2 hover:text-green-600">
                        {p.name}
                      </button>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm font-bold text-stone-900">{naira(p.price)}</span>
                        <span className="text-xs text-yellow-500">★ {p.rating}</span>
                      </div>
                      <button
                        onClick={() => addToCart(p)}
                        className="mt-2 px-4 py-1.5 bg-stone-900 text-white text-xs font-medium rounded-lg hover:bg-green-600 transition-colors"
                      >
                        Add to bag
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        {step < 3 && (
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-stone-200">
            {step > 0 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : <span />}
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed}
              className="inline-flex items-center gap-2 px-6 py-3 bg-stone-900 text-white rounded-full font-medium hover:bg-green-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {step === 2 ? 'See results' : 'Continue'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="flex justify-center mt-8">
            <button
              onClick={onClose}
              className="px-6 py-3 border border-stone-300 rounded-full text-sm font-medium text-stone-700 hover:border-stone-900"
            >
              Back to shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
