import { useState, useEffect, useCallback } from 'react';
import { X, Package, Truck, MapPin, Clock, LogOut, PackageCheck, CheckCircle, XCircle, ShoppingBag } from 'lucide-react';
import { useStore } from '@/store';
import { supabase } from '@/lib/supabase';
import { products as allProducts } from '@/data';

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
}

interface DeliveredOrderRow {
  id: string;
  order_id: string;
  order_number: string;
  tracking_number: string | null;
  total: number;
  items: { product_id?: string; name: string; quantity: number; price: number }[];
  delivered_at: string;
  payment_method: string;
}

const STATUS_ORDER = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
const STATUS_LABELS: Record<string, string> = {
  pending: 'Order Placed',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function formatNaira(kobo: number) {
  return '₦' + (kobo / 100).toLocaleString('en-NG');
}

function formatDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function AccountDrawer() {
  const { isAccountOpen, closeAccount, user, signOut, openAuth, addToCart, openCart } = useStore();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [deliveredOrders, setDeliveredOrders] = useState<DeliveredOrderRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const handleRepeatOrder = (items: DeliveredOrderRow['items']) => {
    items.forEach((item) => {
      const product = allProducts.find((p) => p.id === item.product_id);
      if (product) {
        addToCart(product, item.quantity);
      }
    });
    openCart();
  };

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    const { data, error: dbError } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    setLoading(false);
    if (dbError) {
      setError('Could not load your orders. Please try again.');
      return;
    }
    setOrders((data ?? []) as OrderRow[]);
  }, [user]);

  const fetchDeliveredOrders = useCallback(async () => {
    if (!user) return;
    const { data, error: dbError } = await supabase
      .from('delivered_orders')
      .select('*')
      .eq('user_id', user.id)
      .order('delivered_at', { ascending: false });

    if (!dbError) {
      setDeliveredOrders((data ?? []) as DeliveredOrderRow[]);
    }
  }, [user]);

  useEffect(() => {
    if (isAccountOpen && user) {
      fetchOrders();
      fetchDeliveredOrders();
    }
  }, [isAccountOpen, user, fetchOrders, fetchDeliveredOrders]);

  if (!isAccountOpen) return null;

  const userName = (user?.user_metadata?.full_name as string) || user?.email?.split('@')[0] || 'there';

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40 animate-overlay-in" onClick={closeAccount} />
      <div className="absolute right-0 top-0 bottom-0 w-[28rem] max-w-[92vw] bg-white flex flex-col shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-stone-200">
          <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-green-600" />
            My Account
          </h2>
          <button onClick={closeAccount} className="p-2 -mr-1 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User info */}
        <div className="px-5 py-4 bg-stone-50 border-b border-stone-200">
          <p className="text-sm text-stone-500">Signed in as</p>
          <p className="font-semibold text-stone-900 capitalize">{userName}</p>
          <p className="text-xs text-stone-500 mt-0.5">{user?.email}</p>
        </div>

        {/* Orders */}
        <div className="flex-1 overflow-y-auto p-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-stone-400 mb-4">
            Order History ({orders.length})
          </h3>

          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-4 py-3 rounded-lg">{error}</p>
          )}

          {!loading && !error && orders.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
                <Package className="w-7 h-7 text-stone-400" />
              </div>
              <p className="text-sm font-medium text-stone-700">No orders yet</p>
              <p className="text-xs text-stone-500 mt-1">
                When you place an order, it will appear here with a tracking number.
              </p>
            </div>
          )}

          {!loading && orders.length > 0 && (
            <div className="space-y-3">
              {orders.map((order) => {
                const isExpanded = expandedOrder === order.id;
                const currentStep = STATUS_ORDER.indexOf(order.status);
                const isCancelled = order.status === 'cancelled';
                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-stone-200 overflow-hidden transition-all"
                  >
                    <button
                      onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                      className="w-full flex items-center justify-between px-4 py-3.5 text-left hover:bg-stone-50 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-semibold text-stone-900">{order.order_number}</p>
                        <p className="text-xs text-stone-500 mt-0.5">
                          {formatDate(order.created_at)} · {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-stone-900">{formatNaira(order.total)}</p>
                        <span
                          className={`inline-block text-xs font-medium mt-0.5 px-2 py-0.5 rounded-full ${
                            isCancelled
                              ? 'bg-red-50 text-red-600'
                              : order.status === 'delivered'
                              ? 'bg-green-50 text-green-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4 space-y-4 border-t border-stone-100 pt-4">
                        {/* Tracking number */}
                        {order.tracking_number && (
                          <div className="flex items-center gap-2 bg-green-50 rounded-lg px-3 py-2.5">
                            <Truck className="w-4 h-4 text-green-600 shrink-0" />
                            <div>
                              <p className="text-xs text-stone-500">Tracking number</p>
                              <p className="text-sm font-mono font-semibold text-green-700">
                                {order.tracking_number}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Items */}
                        <div>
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

                        {/* Delivery address */}
                        <div>
                          <p className="text-xs text-stone-500 uppercase tracking-wider mb-2">Delivery address</p>
                          <div className="flex items-start gap-2 text-sm text-stone-700">
                            <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-green-500" />
                            <span>{order.address}, {order.city}, {order.state}</span>
                          </div>
                        </div>

                        {/* Status timeline */}
                        {isCancelled ? (
                          <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-lg p-3">
                            <XCircle className="w-5 h-5 text-red-500 shrink-0" />
                            <p className="text-sm font-medium text-red-600">Order cancelled</p>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between">
                            {STATUS_ORDER.map((step, i) => {
                              const isDone = i <= currentStep;
                              const isCurrent = i === currentStep;
                              const Icon =
                                i === 0 ? Clock
                                : i === 1 ? PackageCheck
                                : i === 2 ? Package
                                : i === 3 ? Truck
                                : CheckCircle;
                              return (
                                <div key={step} className="flex flex-col items-center gap-1 flex-1">
                                  <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                                      isDone ? 'bg-green-500 text-white' : 'bg-stone-100 text-stone-400'
                                    } ${isCurrent ? 'ring-2 ring-green-200' : ''}`}
                                  >
                                    <Icon className="w-4 h-4" />
                                  </div>
                                  <span className={`text-[10px] font-medium ${isDone ? 'text-stone-700' : 'text-stone-400'}`}>
                                    {STATUS_LABELS[step]}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Payment info */}
                        <div className="flex justify-between text-xs text-stone-500 pt-2 border-t border-stone-100">
                          <span>Payment: <span className="font-medium capitalize">{order.payment_method}</span> ({order.payment_status})</span>
                          {order.courier && <span>Courier: <span className="font-medium">{order.courier}</span></span>}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="border-t border-stone-200 px-5 py-4 bg-stone-50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-stone-400">
              Delivered orders ({deliveredOrders.length})
            </h3>
            {deliveredOrders.length > 0 && (
              <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-green-700">
                Completed
              </span>
            )}
          </div>

          {deliveredOrders.length === 0 ? (
            <p className="text-xs text-stone-500">No delivered orders yet.</p>
          ) : (
            <div className="space-y-2">
              {deliveredOrders.map((order) => (
                <div key={order.id} className="rounded-xl border border-stone-200 bg-white p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-stone-900">{order.order_number}</p>
                      <p className="text-[11px] text-stone-500">{formatDate(order.delivered_at)}</p>
                    </div>
                    <span className="text-xs font-semibold text-green-700 bg-green-50 rounded-full px-2 py-0.5">
                      Delivered
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-stone-600">
                    <span>{order.payment_method}</span>
                    <span className="font-semibold text-stone-800">{formatNaira(order.total)}</span>
                  </div>
                  {order.tracking_number && (
                    <p className="mt-2 text-[11px] text-stone-500">
                      Tracking: <span className="font-medium text-stone-700">{order.tracking_number}</span>
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRepeatOrder(order.items)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-green-200 hover:bg-green-50 hover:text-green-700"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Repeat order
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-stone-200 p-5">
          <button
            onClick={() => {
              signOut();
            }}
            className="w-full flex items-center justify-center gap-2 py-3 border border-stone-300 rounded-xl text-sm font-medium text-stone-700 hover:border-red-300 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
