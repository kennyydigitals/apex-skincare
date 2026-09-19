import { useState } from 'react';
import { X, Search, Package, Truck, CheckCircle, Clock, MapPin, PackageCheck, XCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface OrderRow {
  id: string;
  order_number: string;
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  subtotal: number;
  delivery_fee: number;
  payment_method: string;
  payment_status: string;
  status: string;
  tracking_number: string | null;
  courier: string | null;
  estimated_delivery: string | null;
  created_at: string;
  updated_at: string;
}

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: PackageCheck },
  { key: 'processing', label: 'Processing', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle },
];

const STATUS_ORDER = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

function formatNaira(kobo: number) {
  return '₦' + (kobo / 100).toLocaleString('en-NG');
}

function formatDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function OrderTracking({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<OrderRow | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setError('Please enter your order number.');
      return;
    }
    setLoading(true);
    setError('');
    setOrder(null);

    try {
      let q = supabase
        .from('orders')
        .select('*')
        .ilike('order_number', query.trim());

      if (email.trim()) {
        q = q.ilike('email', email.trim());
      }

      const { data, error: dbError } = await q.maybeSingle();

      if (dbError) throw dbError;
      if (!data) {
        setError(
          email.trim()
            ? 'No order found with that number and email. Please check and try again.'
            : 'No order found with that order number. Please check and try again.'
        );
        return;
      }
      setOrder(data as OrderRow);
    } catch {
      setError('Something went wrong looking up your order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = order
    ? STATUS_ORDER.indexOf(order.status)
    : -1;

  const isCancelled = order?.status === 'cancelled';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-overlay-in" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl animate-scale-in">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-stone-100 px-4 sm:px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-green-600" />
            <h2 className="text-base sm:text-lg font-bold text-stone-900">Track your order</h2>
          </div>
          <button onClick={onClose} className="p-2 -mr-1 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          {/* Search form */}
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Order number
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. ABW-1001"
                  className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">
                Email <span className="text-stone-400 font-normal">(optional, for verification)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="The email you used at checkout"
                className="w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            {error && (
              <p className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-lg">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Searching...' : 'Track order'}
            </button>
          </form>

          {/* Order result */}
          {order && (
            <div className="mt-8 space-y-6">
              {/* Order summary */}
              <div className="bg-stone-50 rounded-xl p-5 border border-stone-100">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs text-stone-500 uppercase tracking-wider">Order</p>
                    <p className="text-lg font-bold text-stone-900">{order.order_number}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-stone-500 uppercase tracking-wider">Placed</p>
                    <p className="text-sm font-medium text-stone-700">{formatDate(order.created_at)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-stone-500">Payment</p>
                    <p className="font-medium text-stone-700 capitalize">{order.payment_method}</p>
                    <p className={`text-xs font-medium mt-0.5 ${
                      order.payment_status === 'paid' ? 'text-green-600' : 'text-amber-600'
                    }`}>
                      {order.payment_status}
                    </p>
                  </div>
                  <div>
                    <p className="text-stone-500">Total</p>
                    <p className="font-medium text-stone-700">{formatNaira(order.total)}</p>
                  </div>
                </div>

                {/* Items */}
                <div className="mt-4 pt-4 border-t border-stone-200">
                  <p className="text-xs text-stone-500 uppercase tracking-wider mb-2">Items</p>
                  <ul className="space-y-1.5">
                    {order.items.map((item, i) => (
                      <li key={i} className="flex justify-between text-sm text-stone-700">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="font-medium">{formatNaira(item.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Delivery */}
                <div className="mt-4 pt-4 border-t border-stone-200">
                  <p className="text-xs text-stone-500 uppercase tracking-wider mb-2">Delivery address</p>
                  <div className="flex items-start gap-2 text-sm text-stone-700">
                    <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-green-500" />
                    <span>{order.address}, {order.city}, {order.state}</span>
                  </div>
                </div>

                {/* Tracking & courier */}
                {(order.tracking_number || order.courier || order.estimated_delivery) && (
                  <div className="mt-4 pt-4 border-t border-stone-200 grid grid-cols-2 gap-4 text-sm">
                    {order.tracking_number && (
                      <div>
                        <p className="text-stone-500">Tracking number</p>
                        <p className="font-medium text-stone-700">{order.tracking_number}</p>
                      </div>
                    )}
                    {order.courier && (
                      <div>
                        <p className="text-stone-500">Courier</p>
                        <p className="font-medium text-stone-700">{order.courier}</p>
                      </div>
                    )}
                    {order.estimated_delivery && (
                      <div className="col-span-2">
                        <p className="text-stone-500">Estimated delivery</p>
                        <p className="font-medium text-stone-700">{formatDate(order.estimated_delivery)}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Status timeline */}
              {isCancelled ? (
                <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl p-5">
                  <XCircle className="w-6 h-6 text-red-500 shrink-0" />
                  <div>
                    <p className="font-semibold text-red-700">Order cancelled</p>
                    <p className="text-sm text-red-600">This order has been cancelled. Please contact us if you have questions.</p>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-stone-200" />
                  <div
                    className="absolute left-6 top-6 w-0.5 bg-green-500 transition-all duration-500"
                    style={{ height: `calc(${currentStepIndex >= 0 ? (currentStepIndex / (STATUS_STEPS.length - 1)) * 100 : 0}% - 3rem)` }}
                  />
                  <div className="space-y-6">
                    {STATUS_STEPS.map((step, i) => {
                      const Icon = step.icon;
                      const isDone = i <= currentStepIndex;
                      const isCurrent = i === currentStepIndex;
                      return (
                        <div key={step.key} className="relative flex items-center gap-4">
                          <div
                            className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                              isDone
                                ? 'bg-green-500 text-white'
                                : 'bg-stone-100 text-stone-400'
                            } ${isCurrent ? 'ring-4 ring-green-100' : ''}`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className={`font-medium ${isDone ? 'text-stone-900' : 'text-stone-400'}`}>
                              {step.label}
                            </p>
                            {isCurrent && (
                              <p className="text-xs text-green-600 font-medium">Current status</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Help text */}
          {!order && !error && (
            <div className="mt-6 text-center text-sm text-stone-400">
              <p>Your order number was included in your order confirmation.</p>
              <p className="mt-1">Can't find it? <a href="https://wa.me/2348103193454?text=Hello! I need help finding my order number." target="_blank" rel="noopener noreferrer" className="text-green-600 hover:text-green-700 font-medium">Chat with us on WhatsApp</a>.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
