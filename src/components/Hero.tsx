import { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Truck, RotateCcw, Star, Quote, MessageSquareText } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/store';
import { replaceBrokenImage } from '@/lib/productImages';

type FeedbackItem = {
  id: string;
  customer_name: string | null;
  service_rating: number;
  app_rating: number;
  created_at: string;
};

function formatReviewName(name: string | null | undefined) {
  const value = (name ?? '').trim();
  if (!value) return 'Guest';

  const parts = value.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0];

  return `${parts[0]} ${parts[parts.length - 1].charAt(0).toUpperCase()}.`;
}

export default function Hero({ onShopNow, onTakeQuiz }: { onShopNow: () => void; onTakeQuiz: () => void }) {
  const { user } = useStore();
  const [serviceRating, setServiceRating] = useState(5);
  const [appRating, setAppRating] = useState(4);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  useEffect(() => {
    const fetchFeedback = async () => {
      const { data, error } = await supabase
        .from('customer_feedback')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(6);

      if (!error && data) {
        setFeedback(data as FeedbackItem[]);
      }
    };

    fetchFeedback();
  }, []);

  const handleSubmitRating = async () => {
    setIsSubmitting(true);
    setSubmitMessage('');

    const customerName =
      (user?.user_metadata?.full_name as string | undefined)?.trim() ||
      user?.email?.split('@')[0]?.trim() ||
      'Guest';

    const basePayload = {
      service_rating: serviceRating,
      app_rating: appRating,
    };

    let data;
    let error;

    try {
      const firstAttempt = await supabase
        .from('customer_feedback')
        .insert([
          {
            ...basePayload,
            customer_name: customerName,
          },
        ])
        .select();

      data = firstAttempt.data;
      error = firstAttempt.error;

      if (error && /customer_name|column.*customer_feedback/i.test(error.message)) {
        const fallback = await supabase
          .from('customer_feedback')
          .insert([basePayload])
          .select();

        data = fallback.data;
        error = fallback.error;
      }
    } catch (submitError) {
      const fallback = await supabase
        .from('customer_feedback')
        .insert([basePayload])
        .select();

      data = fallback.data;
      error = fallback.error;
    }

    setIsSubmitting(false);

    if (error || !data || data.length === 0) {
      setSubmitMessage('Could not save your rating. Please try again.');
      return;
    }

    setFeedback((prev) => [
      {
        ...(data[0] as FeedbackItem),
        customer_name: data[0]?.customer_name ?? customerName ?? 'Guest',
      },
      ...prev,
    ].slice(0, 6));
    setSubmitMessage('Thanks for your feedback! Your rating was saved.');
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-green-50 via-stone-50 to-yellow-50">
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 -left-20 w-72 h-72 bg-green-200 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-yellow-200 rounded-full blur-3xl" />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 py-16 lg:py-24 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/80 backdrop-blur rounded-full text-xs font-semibold text-green-600 mb-6 shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            Anambra's most reliable original skincare vendor
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-stone-900 leading-[1.1]">
            Glow that's{' '}
            <span className="text-green-600">authentic</span>,
            <br />
            prices that are <span className="text-yellow-600">honest</span>.
          </h1>
          <p className="mt-6 text-lg text-stone-600 leading-relaxed max-w-lg">
            Shop original skincare, beauty, and wellness products from leading K-beauty
            and international brands — verified authentic, with 30% off all products.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <button
              onClick={onShopNow}
              className="group inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-stone-900 text-white rounded-full font-medium hover:bg-stone-800 transition-all hover:shadow-lg"
            >
              Shop the collection
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onTakeQuiz}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white text-stone-900 rounded-full font-medium border border-stone-300 hover:border-stone-900 transition-all"
            >
              Find your routine
            </button>
          </div>
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-xl">
            {[
              { icon: ShieldCheck, title: '100% Authentic', desc: 'Buy from us, buy PEACE' },
              { icon: Truck, title: 'Fast Delivery', desc: 'Nationwide shipping' },
              { icon: Sparkles, title: '30% Off', desc: 'All products + free gifts' },
              { icon: RotateCcw, title: 'Easy Returns', desc: '7-day return policy' },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="flex items-center gap-2.5">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/80 backdrop-blur flex items-center justify-center shrink-0 shadow-sm">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-xs sm:text-sm font-bold text-stone-900">{f.title}</div>
                    <div className="text-[10px] sm:text-xs text-stone-500">{f.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="relative mt-8 lg:mt-0">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="space-y-3 sm:space-y-4">
              <img
                src="https://images.pexels.com/photos/4173450/pexels-photo-4173450.jpeg?auto=compress&cs=tinysrgb&w=500"
                alt="Skincare cream"
                onError={(event) => replaceBrokenImage(event.currentTarget)}
                className="w-full h-48 sm:h-64 object-cover rounded-2xl shadow-lg"
              />
              <img
                src="https://images.pexels.com/photos/15072928/pexels-photo-15072928.jpeg?auto=compress&cs=tinysrgb&w=500"
                alt="Toner bottle"
                onError={(event) => replaceBrokenImage(event.currentTarget)}
                className="w-full h-32 sm:h-40 object-cover rounded-2xl shadow-lg"
              />
            </div>
            <div className="space-y-3 sm:space-y-4 pt-4 sm:pt-8">
              <img
                src="https://images.pexels.com/photos/30968097/pexels-photo-30968097.jpeg?auto=compress&cs=tinysrgb&w=500"
                alt="Serum dropper"
                onError={(event) => replaceBrokenImage(event.currentTarget)}
                className="w-full h-32 sm:h-40 object-cover rounded-2xl shadow-lg"
              />
              <img
                src="https://images.pexels.com/photos/6690857/pexels-photo-6690857.jpeg?auto=compress&cs=tinysrgb&w=500"
                alt="Face cream jar"
                onError={(event) => replaceBrokenImage(event.currentTarget)}
                className="w-full h-48 sm:h-64 object-cover rounded-2xl shadow-lg"
              />
            </div>
          </div>
          <div className="absolute -bottom-4 -left-2 sm:-left-4 bg-white rounded-2xl shadow-xl p-3 sm:p-4 flex items-center gap-3 max-w-[200px]">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
            </div>
            <div>
              <div className="text-sm font-semibold text-stone-900">24-hour pickup</div>
              <div className="text-xs text-stone-500">in Onitsha Main Market</div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 pb-6 sm:pb-8">
        <div className="rounded-[28px] border border-stone-200 bg-white/80 backdrop-blur-sm shadow-[0_20px_50px_rgba(15,23,42,0.06)] p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-stone-500">Customer rating</p>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center gap-1 text-yellow-500">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="text-base sm:text-lg font-bold text-stone-900">4.9/5</span>
                <span className="text-xs sm:text-sm text-stone-500">from 12,000+ happy customers</span>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700">
              <ShieldCheck className="h-4 w-4" />
              Verified authentic skincare
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {(feedback.length > 0 ? feedback : [
              {
                id: 'sample-1',
                customer_name: null,
                service_rating: 5,
                app_rating: 5,
                created_at: new Date().toISOString(),
              },
              {
                id: 'sample-2',
                customer_name: null,
                service_rating: 5,
                app_rating: 4,
                created_at: new Date().toISOString(),
              },
              {
                id: 'sample-3',
                customer_name: null,
                service_rating: 5,
                app_rating: 5,
                created_at: new Date().toISOString(),
              },
            ]).slice(0, 3).map((item) => {
              const reviewName = formatReviewName(item.customer_name);

              return (
                <div key={item.id} className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-700">
                        {(reviewName ?? 'G').charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-semibold text-stone-800">{reviewName}</span>
                    </div>
                    <Quote className="h-4 w-4 text-stone-400" />
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-yellow-500">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx < Math.round(((item.service_rating + item.app_rating) / 2))
                            ? 'fill-current'
                            : 'text-stone-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-6 text-stone-600">
                    “{reviewName} rated us: {((item.service_rating + item.app_rating) / 2).toFixed(1)}/5. Service {item.service_rating}/5 and app {item.app_rating}/5.”
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl border border-stone-200 bg-stone-50 p-4 sm:p-5">
            <div className="flex items-center gap-2 text-stone-900">
              <MessageSquareText className="h-4 w-4 text-green-600" />
              <h3 className="text-base sm:text-lg font-bold">Rate your experience</h3>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-stone-900">Service quality</p>
                    <p className="text-xs text-stone-500">How was our support and delivery experience?</p>
                  </div>
                  <span className="text-sm font-bold text-stone-900">{serviceRating}/5</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  {Array.from({ length: 5 }).map((_, idx) => {
                    const value = idx + 1;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setServiceRating(value)}
                        className="transition-transform hover:scale-110"
                        aria-label={`Rate service ${value} out of 5`}
                      >
                        <Star
                          className={`h-7 w-7 ${
                            value <= serviceRating ? 'fill-yellow-400 text-yellow-400' : 'text-stone-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-stone-900">App performance</p>
                    <p className="text-xs text-stone-500">How smooth was your shopping experience?</p>
                  </div>
                  <span className="text-sm font-bold text-stone-900">{appRating}/5</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  {Array.from({ length: 5 }).map((_, idx) => {
                    const value = idx + 1;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setAppRating(value)}
                        className="transition-transform hover:scale-110"
                        aria-label={`Rate app performance ${value} out of 5`}
                      >
                        <Star
                          className={`h-7 w-7 ${
                            value <= appRating ? 'fill-yellow-400 text-yellow-400' : 'text-stone-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={handleSubmitRating}
                disabled={isSubmitting}
                className="inline-flex items-center justify-center rounded-full bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? 'Submitting...' : 'Submit rating'}
              </button>

              {submitMessage && (
                <p className="text-sm text-stone-600">{submitMessage}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
