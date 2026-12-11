import { useState, useEffect, useRef } from 'react';
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  ChevronDown,
  User,
  PackageSearch,
  Truck,
  Facebook,
  Instagram,
  Sparkles,
  Phone,
} from 'lucide-react';
import { useStore } from '@/store';
import { brands } from '@/data';
import type { SkinType, SkinConcern, ProductType } from '@/types';
import { replaceBrokenImage } from '@/lib/productImages';

const skinTypes: SkinType[] = [
  'Oily Skin', 'Dry Skin', 'Combination Skin', 'Normal Skin', 'Sensitive Skin', 'Dull Skin',
];

const skinConcerns: SkinConcern[] = [
  'Anti-Aging', 'Brightening', 'Dry Skin Care', 'Large Pores',
  'Acne & Blemishes', 'Hyperpigmentation', 'Eczema Prone Skin', 'Oil Control',
];

const productTypes: ProductType[] = [
  'Cleansers', 'Cleansing Oils', 'Exfoliants', 'Toners', 'Toner Pads',
  'Serums', 'Treatment Products', 'Moisturizers', 'Eye Cream', 'Sunscreen',
  'Sheet Masks', 'Body Care', 'Lip Care', 'Perfumes', 'Other',
];

const collections = [
  { label: 'Face', type: 'collection', value: 'Face' },
  { label: 'Body Care', type: 'collection', value: 'Body Care' },
  { label: 'Lip Care', type: 'collection', value: 'Lip Care' },
  { label: 'Sunscreen', type: 'collection', value: 'Sunscreen' },
  { label: 'Vegan', type: 'collection', value: 'Vegan' },
  { label: 'Derm. Recommended', type: 'collection', value: 'Derm. Recommended' },
];

const ANNOUNCEMENT_MESSAGES = [
  '🕐 FREE Esthetician Consultation | Tuesday–Saturday  ·  10:00 AM – 5:00 PM',
  '🛍️ 30% off all products + free gifts on every order',
  '🕐 We are open on Sundays  ·  11:00 am – 5:00 pm',
  '📞 Call / WhatsApp us: 09119892036',
];

function AnnouncementBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % ANNOUNCEMENT_MESSAGES.length), 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="bg-[#c8d8e8] text-stone-800 text-xs sm:text-sm overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-center gap-8">
        {/* Scrolling ticker */}
        <div className="relative h-5 overflow-hidden flex-1 text-center">
          {ANNOUNCEMENT_MESSAGES.map((msg, i) => (
            <span
              key={i}
              className={`absolute inset-0 flex items-center justify-center font-medium transition-all duration-500 ${
                i === index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              {msg}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

type MegaMenu = 'shop' | 'brands' | 'collections' | 'expert' | 'more' | null;

export default function Header({
  onNavigate,
  onTrackOrder,
}: {
  onNavigate: (filter: { type?: string; value?: string }) => void;
  onTrackOrder: () => void;
}) {
  const {
    cartCount,
    wishlist,
    openCart,
    openWishlist,
    openSearch,
    isMenuOpen,
    openMenu,
    closeMenu,
    user,
    openAccount,
    openAuth,
  } = useStore();

  const [openMega, setOpenMega] = useState<MegaMenu>(null);
  const [searchVal, setSearchVal] = useState('');
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMegaEnter = (name: MegaMenu) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMega(name);
  };

  const handleMegaLeave = () => {
    closeTimer.current = setTimeout(() => setOpenMega(null), 120);
  };

  const nav = (filter: { type?: string; value?: string }) => {
    onNavigate(filter);
    setOpenMega(null);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      onNavigate({ type: 'search', value: searchVal.trim() });
      setSearchVal('');
    }
  };

  return (
    <>
      <AnnouncementBar />

      {/* ── Row 1: search | logo | actions ── */}
      <div className="bg-[#e8ecd8] border-b border-[#d4d8c0]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          {/* Hamburger (mobile only) */}
          <button onClick={openMenu} className="lg:hidden p-2 -ml-2 text-stone-700" aria-label="Menu">
            <Menu className="w-6 h-6" />
          </button>

          {/* Search (desktop only) */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center bg-white rounded-full border border-stone-300 overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-stone-400 transition-all flex-1 max-w-md">
            <button type="submit" className="pl-4 pr-3 text-stone-400 hover:text-stone-700 transition-colors flex-shrink-0">
              <Search className="w-4 h-4" />
            </button>
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search for products..."
              className="flex-1 pr-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 bg-transparent focus:outline-none"
            />
          </form>

          {/* Logo (center) */}
          <a href="/" className="select-none group mx-auto lg:mx-0 flex items-center gap-2">
            <img
              src="/Black_and_White_Modern_T_Initials_Logo__3_-removebg-preview.png"
              alt="Apex Skincare logo"
              onError={(event) => replaceBrokenImage(event.currentTarget)}
              className="w-9 h-9 object-contain"
            />
            <span className="text-base font-bold tracking-tight text-stone-900 group-hover:text-green-700 transition-colors leading-tight">
              apex<span className="text-green-700"> skincare</span>
            </span>
          </a>

          {/* Actions (right) */}
          <div className="flex items-center justify-end gap-1 sm:gap-2 ml-auto">
            {/* Mobile search icon */}
            <button onClick={openSearch} className="md:hidden p-2 text-stone-700 hover:text-green-700 transition-colors" aria-label="Search">
              <Search className="w-5 h-5" />
            </button>

            {user ? (
              <button
                onClick={openAccount}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-stone-700 hover:text-green-700 transition-colors"
                aria-label="My account"
              >
                <User className="w-5 h-5" />
                <span className="hidden lg:inline text-xs font-semibold uppercase tracking-wide">
                  {(user.user_metadata?.full_name as string)?.split(' ')[0] || 'Account'}
                </span>
              </button>
            ) : (
              <button
                onClick={() => openAuth('signin')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-stone-700 hover:text-green-700 transition-colors"
                aria-label="Sign in"
              >
                <User className="w-5 h-5" />
                <span className="hidden lg:inline text-xs font-semibold uppercase tracking-wide">Sign In</span>
              </button>
            )}

            <button
              onClick={openWishlist}
              className="p-2 text-stone-700 hover:text-green-700 transition-colors relative"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-stone-800 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              onClick={openCart}
              className="relative flex items-center justify-center w-10 h-10 text-stone-700 hover:text-green-700 transition-colors"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 bg-stone-800 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Row 2: navigation ── */}
      <header className="sticky top-0 z-40 bg-[#d8e0c8] border-b border-[#c4cbb0] shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="hidden lg:flex items-center justify-center h-12 gap-1">

            {/* SHOP */}
            <NavItem label="SHOP" open={openMega === 'shop'} onEnter={() => handleMegaEnter('shop')} onLeave={handleMegaLeave}>
              <div className="w-[660px] grid grid-cols-3 gap-6 p-6">
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-3">Skin Type</h4>
                  <ul className="space-y-2">
                    {skinTypes.map((s) => (
                      <li key={s}>
                        <button onClick={() => nav({ type: 'skinType', value: s })} className="text-sm text-stone-700 hover:text-green-700 transition-colors">{s}</button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-3">Skin Concern</h4>
                  <ul className="space-y-2">
                    {skinConcerns.map((s) => (
                      <li key={s}>
                        <button onClick={() => nav({ type: 'skinConcern', value: s })} className="text-sm text-stone-700 hover:text-green-700 transition-colors">{s}</button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-3">Product Type</h4>
                  <ul className="space-y-2">
                    {productTypes.map((s) => (
                      <li key={s}>
                        <button onClick={() => nav({ type: 'productType', value: s })} className="text-sm text-stone-700 hover:text-green-700 transition-colors">{s}</button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </NavItem>

            {/* BRANDS */}
            <NavItem label="BRANDS" open={openMega === 'brands'} onEnter={() => handleMegaEnter('brands')} onLeave={handleMegaLeave}>
              <div className="w-[480px] p-6">
                <div className="grid grid-cols-3 gap-x-4 gap-y-2">
                  {brands.map((b) => (
                    <button key={b.name} onClick={() => nav({ type: 'brand', value: b.name })} className="text-sm text-stone-700 hover:text-green-700 transition-colors text-left py-1">
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>
            </NavItem>

            {/* COLLECTIONS */}
            <NavItem label="COLLECTIONS" open={openMega === 'collections'} onEnter={() => handleMegaEnter('collections')} onLeave={handleMegaLeave}>
              <div className="w-64 p-4">
                <ul className="space-y-2">
                  {collections.map((c) => (
                    <li key={c.label}>
                      <button onClick={() => nav({ type: c.type, value: c.value })} className="text-sm text-stone-700 hover:text-green-700 transition-colors w-full text-left py-1.5 px-2 rounded-lg hover:bg-stone-50">
                        {c.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </NavItem>

            {/* SPEAK TO AN EXPERT */}
            <NavItem label="SPEAK TO AN EXPERT" open={openMega === 'expert'} onEnter={() => handleMegaEnter('expert')} onLeave={handleMegaLeave}>
              <div className="w-72 p-5 space-y-3">
                <p className="text-sm text-stone-600 leading-relaxed">
                  Chat with our in-house estheticians for personalised skincare advice, product recommendations, and routine building.
                </p>
                <a
                  href="https://wa.me/2349119892036?text=Hello! I'd like to speak to a skincare expert."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 w-full py-2.5 px-4 bg-green-600 text-white text-sm font-semibold rounded-xl hover:bg-green-700 transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white flex-shrink-0"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg>
                  Chat on WhatsApp
                </a>
                <div className="text-xs text-stone-400 space-y-0.5 pt-1">
                  <p>Tue – Sat: 10:00 AM – 5:00 PM</p>
                  <p>Sunday: 11:00 AM – 5:00 PM</p>
                </div>
              </div>
            </NavItem>

            {/* MORE INFO */}
            <NavItem label="MORE INFO" open={openMega === 'more'} onEnter={() => handleMegaEnter('more')} onLeave={handleMegaLeave}>
              <div className="w-56 p-4">
                <ul className="space-y-1">
                  {[
                    { label: 'Bestsellers', action: () => nav({ type: 'bestsellers' }) },
                    { label: 'New Arrivals', action: () => nav({ type: 'new' }) },
                    { label: 'Sale', action: () => nav({ type: 'sale' }) },
                    { label: 'Track My Order', action: () => { onTrackOrder(); setOpenMega(null); } },
                  ].map((item) => (
                    <li key={item.label}>
                      <button onClick={item.action} className="text-sm text-stone-700 hover:text-green-700 transition-colors w-full text-left py-1.5 px-2 rounded-lg hover:bg-stone-50">
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </NavItem>

          </nav>


        </div>
      </header>

      {/* Mobile drawer */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40 animate-overlay-in" onClick={closeMenu} />
          <div className="absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white overflow-y-auto animate-slide-in-left">
            <div className="flex items-center justify-between p-4 border-b border-stone-200 sticky top-0 bg-white z-10">
              <span className="text-xl font-bold text-stone-900">Menu</span>
              <button onClick={closeMenu} className="p-2 -mr-1 text-stone-600 rounded-lg hover:bg-stone-100 transition-colors"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-4 space-y-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Shop by Skin Type</h4>
                <ul className="space-y-1.5">
                  {skinTypes.map((s) => (
                    <li key={s}><button onClick={() => { onNavigate({ type: 'skinType', value: s }); closeMenu(); }} className="text-sm text-stone-700 hover:text-green-600">{s}</button></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Skin Concern</h4>
                <ul className="space-y-1.5">
                  {skinConcerns.map((s) => (
                    <li key={s}><button onClick={() => { onNavigate({ type: 'skinConcern', value: s }); closeMenu(); }} className="text-sm text-stone-700 hover:text-green-600">{s}</button></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Product Type</h4>
                <ul className="space-y-1.5">
                  {productTypes.map((s) => (
                    <li key={s}><button onClick={() => { onNavigate({ type: 'productType', value: s }); closeMenu(); }} className="text-sm text-stone-700 hover:text-green-600">{s}</button></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Collections</h4>
                <ul className="space-y-1.5">
                  {collections.map((c) => (
                    <li key={c.label}><button onClick={() => { onNavigate({ type: c.type, value: c.value }); closeMenu(); }} className="text-sm text-stone-700 hover:text-green-600">{c.label}</button></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Brands</h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {brands.map((b) => (
                    <button key={b.name} onClick={() => { onNavigate({ type: 'brand', value: b.name }); closeMenu(); }} className="text-sm text-stone-700 hover:text-green-600 text-left">{b.name}</button>
                  ))}
                </div>
              </div>
              <div className="border-t border-stone-200 pt-4 space-y-2">
                <button onClick={() => { onNavigate({ type: 'bestsellers' }); closeMenu(); }} className="block text-sm font-medium text-stone-700">Bestsellers</button>
                <button onClick={() => { onNavigate({ type: 'new' }); closeMenu(); }} className="block text-sm font-medium text-stone-700">New Arrivals</button>
                <button onClick={() => { onNavigate({ type: 'sale' }); closeMenu(); }} className="block text-sm font-medium text-green-600">Sale</button>
                <button onClick={() => { onTrackOrder(); closeMenu(); }} className="flex items-center gap-1.5 text-sm font-medium text-stone-700">
                  <PackageSearch className="w-4 h-4" /> Track order
                </button>
                {user ? (
                  <button onClick={() => { openAccount(); closeMenu(); }} className="flex items-center gap-1.5 text-sm font-medium text-stone-700">
                    <User className="w-4 h-4" /> My account
                  </button>
                ) : (
                  <button onClick={() => { openAuth('signin'); closeMenu(); }} className="flex items-center gap-1.5 text-sm font-medium text-stone-700">
                    <User className="w-4 h-4" /> Sign in / Sign up
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WhatsApp floating button */}
      <a
        href="https://wa.me/2349119892036"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 shadow-lg shadow-green-500/30 flex items-center justify-center transition-all hover:scale-110 group"
      >
        <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
        </svg>
        <span className="absolute right-16 whitespace-nowrap bg-stone-900 text-white text-sm font-medium px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          Chat with us
        </span>
      </a>
    </>
  );
}

/* ── Nav item with mega dropdown ── */
function NavItem({
  label,
  open,
  onEnter,
  onLeave,
  children,
}: {
  label: string;
  open: boolean;
  onEnter: () => void;
  onLeave: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      <button className={`flex items-center gap-0.5 px-4 h-12 text-xs font-bold tracking-wider transition-colors ${open ? 'text-green-800' : 'text-stone-800 hover:text-green-800'}`}>
        {label}
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 pt-1">
          <div className="bg-white border border-stone-200 rounded-2xl shadow-2xl overflow-hidden">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}
