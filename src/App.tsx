import { useState, useRef, useEffect } from 'react';
import { ShoppingBag } from 'lucide-react';
import { StoreProvider, useStore } from '@/store';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import CategoryStrip from '@/components/CategoryStrip';
import BrandLogoCarousel from '@/components/BrandLogoCarousel';
import ProductGrid from '@/components/ProductGrid';
import Footer from '@/components/Footer';
import { CartDrawer, WishlistDrawer } from '@/components/Drawers';
import SearchOverlay from '@/components/SearchOverlay';
import ProductModal from '@/components/ProductModal';
import SkinQuiz from '@/components/SkinQuiz';
import OrderTracking from '@/components/OrderTracking';
import AuthModal from '@/components/AuthModal';
import AccountDrawer from '@/components/AccountDrawer';
import AdminDashboard from '@/components/AdminDashboard';
import { hydrateProductsFromSupabase, naira, products as initialProducts } from '@/data';
import type { Product } from '@/types';

function FloatingCartButton() {
  const { cartCount, cartTotal, openCart } = useStore();

  if (cartCount === 0) return null;

  return (
    <button
      type="button"
      onClick={openCart}
      className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full bg-stone-900 text-white shadow-[0_18px_35px_rgba(19,24,21,0.28)] border border-stone-700 px-3 py-2.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-green-700 sm:bottom-5 sm:right-5 sm:gap-3 sm:px-4 sm:py-3"
      aria-label="Open cart"
    >
      <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/10 sm:h-9 sm:w-9">
        <ShoppingBag className="h-4 w-4 sm:h-4 sm:w-4" />
        <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-500 px-1 text-[10px] font-bold text-stone-950">
          {cartCount}
        </span>
      </span>
      <span className="hidden flex-col items-start leading-none sm:flex">
        <span className="text-[10px] uppercase tracking-[0.2em] text-stone-300">Bag</span>
        <span className="text-sm font-semibold">{naira(cartTotal)}</span>
      </span>
    </button>
  );
}

function AppContent() {
  const { selectedProduct, user } = useStore();
  const [filter, setFilter] = useState<{ type?: string; value?: string }>({});
  const [showQuiz, setShowQuiz] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [catalog, setCatalog] = useState<Product[]>(initialProducts);
  const shopRef = useRef<HTMLDivElement>(null);
  const adminEmail = (import.meta.env.VITE_ADMIN_EMAIL ?? 'apexskincare332@gmail.com').toLowerCase();

  useEffect(() => {
    if (user?.email?.toLowerCase() === adminEmail) return;

    let active = true;
    hydrateProductsFromSupabase()
      .then((loadedProducts) => {
        if (active) {
          setCatalog(loadedProducts);
        }
      })
      .catch((error: unknown) => {
        console.error('Could not load the product catalog from Supabase:', error);
      });

    return () => {
      active = false;
    };
  }, [adminEmail, user?.email]);

  if (user && user.email?.toLowerCase() === adminEmail) {
    return <AdminDashboard />;
  }

  const handleNavigate = (f: { type?: string; value?: string }) => {
    setFilter(f);
    setShowQuiz(false);
    setTimeout(() => {
      shopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleOpenTracking = () => {
    setShowTracking(true);
  };

  return (
    <div className="min-h-screen bg-white">
      <Header onNavigate={handleNavigate} onTrackOrder={handleOpenTracking} />
      <Hero
        onShopNow={() => shopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
        onTakeQuiz={() => setShowQuiz(true)}
      />
      <CategoryStrip onNavigate={handleNavigate} />
      <div ref={shopRef}>
        <ProductGrid products={catalog} initialFilter={filter} key={JSON.stringify(filter)} />
      </div>
      <BrandLogoCarousel onNavigate={handleNavigate} />
      <Footer onNavigate={handleNavigate} onTrackOrder={handleOpenTracking} />

      {/* Overlays */}
      <CartDrawer />
      <FloatingCartButton />
      <WishlistDrawer onNavigate={handleNavigate} />
      <SearchOverlay onNavigate={handleNavigate} />
      <AuthModal />
      <AccountDrawer />
      {selectedProduct && <ProductModal product={selectedProduct} />}
      {showQuiz && <SkinQuiz onClose={() => setShowQuiz(false)} />}
      {showTracking && <OrderTracking onClose={() => setShowTracking(false)} />}
    </div>
  );
}

function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

export default App;
