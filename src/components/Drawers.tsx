import { useState, useEffect } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, CreditCard, MessageCircle, MapPin, ChevronLeft, Check } from 'lucide-react';
import { useStore } from '@/store';
import { naira, products as allProducts } from '@/data';
import { supabase } from '@/lib/supabase';
import type { CartItem } from '@/types';

const WHATSAPP_NUMBER = '2348103193454';
const DELIVERY_FEE = 3000;
const FREE_DELIVERY_CITY = 'onitsha';

function computeDeliveryFee(city: string): number {
  return city.trim().toLowerCase() === FREE_DELIVERY_CITY ? 0 : DELIVERY_FEE;
}
const PAYSTACK_PUBLIC_KEY = 'pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx';

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
  'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
  'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
  'Taraba', 'Yobe', 'Zamfara',
];

declare global {
  interface Window {
    PaystackPop: {
      setup: (config: {
        key: string;
        email: string;
        amount: number;
        currency: string;
        ref: string;
        callback: (response: { reference: string }) => void;
        onClose: () => void;
      }) => { openIframe: () => void };
    };
  }
}

interface DeliveryInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  notes: string;
}

const emptyDelivery: DeliveryInfo = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  notes: '',
};

function generateRef() {
  return 'ABW-' + Date.now() + '-' + Math.floor(Math.random() * 1000000);
}

function buildWhatsAppOrder(cart: CartItem[], total: number, info: DeliveryInfo, deliveryFee: number) {
  const lines = cart.map((item) => `• ${item.product.name} (${item.product.brand}) x${item.quantity} — ${naira(item.product.price * item.quantity)}`);
  const message =
    `Hello Apex Skincare! I'd like to order:%0A%0A` +
    `${lines.join('%0A')}%0A%0A` +
    `*Subtotal: ${naira(total)}*%0A` +
    (deliveryFee > 0 ? `*Delivery Fee: ${naira(deliveryFee)}*%0A` : `*Delivery: Free (Onitsha)*%0A`) +
    `*Total: ${naira(total + deliveryFee)}*%0A%0A` +
    `*Delivery Details*%0A` +
    `Name: ${info.name}%0A` +
    `Phone: ${info.phone}%0A` +
    `Address: ${info.address}%0A` +
    `City: ${info.city}%0A` +
    `State: ${info.state}%0A` +
    (info.notes ? `Notes: ${info.notes}%0A` : '') +
    `%0APlease confirm availability and delivery. Thank you!`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
}

function validateDelivery(info: DeliveryInfo): string | null {
  if (!info.name.trim()) return 'Please enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email)) return 'Please enter a valid email address.';
  if (!info.phone.trim() || info.phone.replace(/\s/g, '').length < 7) return 'Please enter a valid phone number.';
  if (!info.address.trim()) return 'Please enter your delivery address.';
  if (!info.city.trim()) return 'Please enter your city.';
  if (!info.state.trim()) return 'Please select your state.';
  return null;
}

function buildOrderPayload(cart: CartItem[], total: number, info: DeliveryInfo, method: 'paystack' | 'whatsapp', deliveryFee: number, userId?: string, reference?: string) {
  return {
    customer_name: info.name,
    email: info.email,
    phone: info.phone,
    address: info.address,
    city: info.city,
    state: info.state,
    notes: info.notes || null,
    user_id: userId || null,
    items: cart.map((item) => ({
      product_id: item.product.id,
      name: item.product.name,
      brand: item.product.brand,
      price: item.product.price,
      quantity: item.quantity,
    })),
    subtotal: Math.round(total * 100),
    delivery_fee: Math.round(deliveryFee * 100),
    total: Math.round((total + deliveryFee) * 100),
    payment_method: method,
    payment_status: method === 'whatsapp' ? 'pending' : 'paid',
    payment_reference: reference || null,
  };
}

export function CartDrawer() {
  const { isCartOpen, closeCart, cart, updateQuantity, removeFromCart, cartTotal, openProduct, clearCart, user } = useStore();
  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [delivery, setDelivery] = useState<DeliveryInfo>(emptyDelivery);
  const [formError, setFormError] = useState('');
  const [paying, setPaying] = useState(false);
  const [paySuccess, setPaySuccess] = useState(false);
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    if (user) {
      setDelivery((prev) => ({
        ...prev,
        name: user.user_metadata?.full_name || prev.name,
        email: user.email || prev.email,
      }));
    }
  }, [user]);

  const deliveryFee = computeDeliveryFee(delivery.city);
  const grandTotal = cartTotal + deliveryFee;

  if (!isCartOpen) return null;

  const handleClose = () => {
    setStep('cart');
    setFormError('');
    setOrderError('');
    closeCart();
  };

  const handleBackToCart = () => {
    setStep('cart');
    setFormError('');
  };

  const handleProceedToCheckout = () => {
    setStep('checkout');
    setFormError('');
    setOrderError('');
  };

  const handleWhatsAppCheckout = async () => {
    const error = validateDelivery(delivery);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError('');
    setOrderError('');
    const { error: dbError } = await supabase.from('orders').insert([buildOrderPayload(cart, cartTotal, delivery, 'whatsapp', deliveryFee, user?.id)]);
    if (dbError) {
      setOrderError('Could not save your order. Please try again.');
      return;
    }
    window.open(buildWhatsAppOrder(cart, cartTotal, delivery, deliveryFee), '_blank');
    clearCart();
    setStep('cart');
    setDelivery(emptyDelivery);
  };

  const handlePaystack = async () => {
    const error = validateDelivery(delivery);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError('');
    setOrderError('');
    setPaying(true);
    const reference = generateRef();
    const handler = window.PaystackPop.setup({
      key: PAYSTACK_PUBLIC_KEY,
      email: delivery.email,
      amount: Math.round(grandTotal * 100),
      currency: 'NGN',
      ref: reference,
      callback: async () => {
        const { error: dbError } = await supabase.from('orders').insert([buildOrderPayload(cart, cartTotal, delivery, 'paystack', deliveryFee, user?.id, reference)]);
        setPaying(false);
        if (dbError) {
          setOrderError('Payment succeeded but we could not save your order. Please contact us with your reference: ' + reference);
          return;
        }
        setPaySuccess(true);
        clearCart();
        setStep('cart');
        setDelivery(emptyDelivery);
        setTimeout(() => setPaySuccess(false), 5000);
      },
      onClose: () => setPaying(false),
    });
    handler.openIframe();
  };

  const inputClass = 'w-full px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent';

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40 animate-overlay-in" onClick={handleClose} />
      <div className="absolute right-0 top-0 bottom-0 w-[400px] max-w-[92vw] bg-white flex flex-col shadow-2xl animate-slide-in-right">
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-stone-200">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button onClick={handleBackToCart} className="p-1.5 -ml-1 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              {step === 'cart' ? (
                <>
                  <ShoppingBag className="w-5 h-5" />
                  Your Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
                </>
              ) : (
                <>
                  <MapPin className="w-5 h-5" />
                  Delivery Details
                </>
              )}
            </h2>
          </div>
          <button onClick={handleClose} className="p-2 -mr-1 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {paySuccess && (
          <div className="mx-5 mt-5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-4 text-sm text-emerald-700 text-center flex items-center justify-center gap-2">
            <Check className="w-5 h-5" />
            Payment successful! We'll contact you shortly to confirm delivery.
          </div>
        )}

        {cart.length === 0 && !paySuccess ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center mb-4">
              <ShoppingBag className="w-8 h-8 text-stone-400" />
            </div>
            <p className="text-lg font-medium text-stone-700">Your bag is empty</p>
            <p className="text-sm text-stone-500 mt-1">Add some products to get started.</p>
            <button
              onClick={handleClose}
              className="mt-6 px-6 py-3 bg-stone-900 text-white rounded-full text-sm font-medium hover:bg-green-600 transition-colors"
            >
              Continue shopping
            </button>
          </div>
        ) : step === 'cart' && !paySuccess ? (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.map((item) => (
                <div key={item.product.id} className="flex gap-3">
                  <button
                    onClick={() => { openProduct(item.product); handleClose(); }}
                    className="w-20 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0"
                  >
                    <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-green-600 font-medium">{item.product.brand}</div>
                    <button
                      onClick={() => { openProduct(item.product); handleClose(); }}
                      className="block text-left text-sm font-medium text-stone-900 line-clamp-2 hover:text-green-600"
                    >
                      {item.product.name}
                    </button>
                    <div className="text-sm font-bold text-stone-900 mt-1">{naira(item.product.price)}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center border border-stone-300 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="p-1.5 text-stone-600 hover:text-stone-900"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-sm font-medium w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="p-1.5 text-stone-600 hover:text-stone-900"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1.5 text-stone-400 hover:text-green-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-stone-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-base font-medium text-stone-700">Subtotal</span>
                <span className="text-xl font-bold text-stone-900">{naira(cartTotal)}</span>
              </div>
              <p className="text-xs text-stone-500">Shipping and taxes calculated at checkout.</p>
              <button
                onClick={handleProceedToCheckout}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-stone-900 text-white rounded-full font-medium hover:bg-stone-800 transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleClose}
                className="w-full text-center text-sm text-stone-600 hover:text-stone-900"
              >
                Continue shopping
              </button>
            </div>
          </>
        ) : !paySuccess ? (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-stone-700">Subtotal</span>
                  <span className="text-sm font-bold text-stone-900">{naira(cartTotal)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-stone-700">Delivery Fee</span>
                  <span className="text-sm font-bold text-stone-900">
                    {deliveryFee === 0 ? 'Free' : naira(deliveryFee)}
                  </span>
                </div>
                {deliveryFee === 0 && delivery.city.trim() !== '' && (
                  <p className="text-xs text-green-600">Free delivery within Onitsha</p>
                )}
                {deliveryFee > 0 && delivery.city.trim() !== '' && (
                  <p className="text-xs text-stone-500">Outside Onitsha — flat {naira(DELIVERY_FEE)} fee</p>
                )}
                <p className="text-xs text-stone-500 pt-1">{cart.reduce((s, i) => s + i.quantity, 0)} item(s) in your bag</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-stone-500 mb-1 block">Full Name *</label>
                  <input
                    type="text"
                    value={delivery.name}
                    onChange={(e) => setDelivery({ ...delivery, name: e.target.value })}
                    placeholder="Jane Doe"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-500 mb-1 block">Email *</label>
                  <input
                    type="email"
                    value={delivery.email}
                    onChange={(e) => setDelivery({ ...delivery, email: e.target.value })}
                    placeholder="your@email.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-500 mb-1 block">Phone *</label>
                  <input
                    type="tel"
                    value={delivery.phone}
                    onChange={(e) => setDelivery({ ...delivery, phone: e.target.value })}
                    placeholder="0801 234 5678"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-500 mb-1 block">Delivery Address *</label>
                  <textarea
                    value={delivery.address}
                    onChange={(e) => setDelivery({ ...delivery, address: e.target.value })}
                    placeholder="House number, street name, area"
                    rows={2}
                    className={inputClass + ' resize-none'}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-stone-500 mb-1 block">City *</label>
                    <input
                      type="text"
                      value={delivery.city}
                      onChange={(e) => setDelivery({ ...delivery, city: e.target.value })}
                      placeholder="e.g. Lekki"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-stone-500 mb-1 block">State *</label>
                    <select
                      value={delivery.state}
                      onChange={(e) => setDelivery({ ...delivery, state: e.target.value })}
                      className={inputClass + ' appearance-none cursor-pointer'}
                    >
                      <option value="">Select state</option>
                      {NIGERIAN_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-500 mb-1 block">Delivery Notes (optional)</label>
                  <input
                    type="text"
                    value={delivery.notes}
                    onChange={(e) => setDelivery({ ...delivery, notes: e.target.value })}
                    placeholder="e.g. Call before delivery"
                    className={inputClass}
                  />
                </div>
              </div>

              {formError && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                  {formError}
                </div>
              )}
              {orderError && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
                  {orderError}
                </div>
              )}
            </div>

            <div className="border-t border-stone-200 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-base font-medium text-stone-700">Total</span>
                <span className="text-xl font-bold text-stone-900">{naira(grandTotal)}</span>
              </div>

              <button
                onClick={handlePaystack}
                disabled={paying}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-stone-900 text-white rounded-full font-medium hover:bg-stone-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CreditCard className="w-4 h-4" />
                {paying ? 'Processing...' : `Pay ${naira(grandTotal)} with Paystack`}
              </button>

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-stone-200" />
                <span className="text-xs text-stone-400">or</span>
                <div className="flex-1 h-px bg-stone-200" />
              </div>

              <button
                onClick={handleWhatsAppCheckout}
                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-green-600 text-white rounded-full font-medium hover:bg-green-700 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Checkout via WhatsApp
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

export function WishlistDrawer({ onNavigate }: { onNavigate: (filter: { type: string; value: string }) => void }) {
  const { isWishlistOpen, closeWishlist, wishlist, toggleWishlist, addToCart } = useStore();
  const items = allProducts.filter((p) => wishlist.includes(p.id));

  if (!isWishlistOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40 animate-overlay-in" onClick={closeWishlist} />
      <div className="absolute right-0 top-0 bottom-0 w-[400px] max-w-[92vw] bg-white flex flex-col shadow-2xl animate-slide-in-right">
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-stone-200">
          <h2 className="text-lg font-bold text-stone-900">Wishlist ({wishlist.length})</h2>
          <button onClick={closeWishlist} className="p-2 -mr-1 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center mb-4">
              <ShoppingBag className="w-8 h-8 text-stone-400" />
            </div>
            <p className="text-lg font-medium text-stone-700">No favorites yet</p>
            <p className="text-sm text-stone-500 mt-1">Tap the heart on any product to save it here.</p>
            <button
              onClick={() => { closeWishlist(); onNavigate({ type: 'all', value: '' }); }}
              className="mt-6 px-6 py-3 bg-stone-900 text-white rounded-full text-sm font-medium hover:bg-green-600 transition-colors"
            >
              Browse products
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.map((product) => (
              <div key={product.id} className="flex gap-3">
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-green-600 font-medium">{product.brand}</div>
                  <div className="text-sm font-medium text-stone-900 line-clamp-2">{product.name}</div>
                  <div className="text-sm font-bold text-stone-900 mt-1">{naira(product.price)}</div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => { addToCart(product); }}
                      className="px-3 py-1.5 bg-stone-900 text-white text-xs font-medium rounded-lg hover:bg-green-600 transition-colors"
                    >
                      Add to bag
                    </button>
                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className="px-3 py-1.5 border border-stone-300 text-stone-600 text-xs font-medium rounded-lg hover:border-green-600 hover:text-green-600 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
