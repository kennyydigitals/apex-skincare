import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { Product, CartItem } from '@/types';
import { supabase } from '@/lib/supabase';

interface StoreState {
  cart: CartItem[];
  wishlist: string[];
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  isMenuOpen: boolean;
  isAccountOpen: boolean;
  isAuthOpen: boolean;
  authMode: 'signin' | 'signup';
  selectedProduct: Product | null;
  searchQuery: string;
  user: User | null;
  session: Session | null;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  openCart: () => void;
  closeCart: () => void;
  openWishlist: () => void;
  closeWishlist: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openMenu: () => void;
  closeMenu: () => void;
  openAccount: () => void;
  closeAccount: () => void;
  openAuth: (mode?: 'signin' | 'signup') => void;
  closeAuth: () => void;
  openProduct: (product: Product) => void;
  closeProduct: () => void;
  setSearchQuery: (query: string) => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, name: string, phone?: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  cartCount: number;
  cartTotal: number;
}

const StoreContext = createContext<StoreState | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      (async () => {
        setSession(newSession);
        setUser(newSession?.user ?? null);
        if (newSession) {
          setIsAuthOpen(false);
        }
      })();
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    setIsCartOpen(true);
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  }, []);

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  }, []);

  const signUp = useCallback(async (email: string, password: string, name: string, phone = '') => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          phone,
        },
      },
    });

    if (error) return { error: error.message };

    const user = data.user;
    if (!user) {
      return { error: 'Account created, but the session could not be initialized.' };
    }

    const signInResult = await supabase.auth.signInWithPassword({ email, password });
    if (signInResult.error) {
      return {
        error: 'Account created successfully. Please sign in manually to continue.',
      };
    }

    const { error: profileError } = await supabase.from('customer_profiles').upsert(
      {
        id: user.id,
        email: email.trim(),
        full_name: name.trim(),
        phone: phone.trim(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (profileError) {
      return {
        error: 'Account created successfully. Your profile could not be saved yet, but you are signed in.',
      };
    }

    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setIsAccountOpen(false);
  }, []);

  const value = useMemo<StoreState>(
    () => ({
      cart,
      wishlist,
      isCartOpen,
      isWishlistOpen,
      isSearchOpen,
      isMenuOpen,
      isAccountOpen,
      isAuthOpen,
      authMode,
      selectedProduct,
      searchQuery,
      user,
      session,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      signIn,
      signUp,
      signOut,
      openCart: () => {
        setIsCartOpen(true);
        setIsWishlistOpen(false);
      },
      closeCart: () => setIsCartOpen(false),
      openWishlist: () => {
        setIsWishlistOpen(true);
        setIsCartOpen(false);
      },
      closeWishlist: () => setIsWishlistOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      openMenu: () => setIsMenuOpen(true),
      closeMenu: () => setIsMenuOpen(false),
      openAccount: () => setIsAccountOpen(true),
      closeAccount: () => setIsAccountOpen(false),
      openAuth: (mode: 'signin' | 'signup' = 'signin') => {
        setAuthMode(mode);
        setIsAuthOpen(true);
      },
      closeAuth: () => setIsAuthOpen(false),
      openProduct: (product: Product) => setSelectedProduct(product),
      closeProduct: () => setSelectedProduct(null),
      setSearchQuery,
      cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
      cartTotal: cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    }),
    [
      cart,
      wishlist,
      isCartOpen,
      isWishlistOpen,
      isSearchOpen,
      isMenuOpen,
      isAccountOpen,
      isAuthOpen,
      authMode,
      selectedProduct,
      searchQuery,
      user,
      session,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      toggleWishlist,
      isInWishlist,
      signIn,
      signUp,
      signOut,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
