'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export interface CartItem {
  key: string; // `${produkId}::${varianId || 'default'}`
  produkId: string;
  nama: string;
  varianId: string | null;
  varianNama: string;
  harga: number;
  fotoUrl: string;
  supplierNama: string;
  stokSlot: number;
  jumlah: number;
}

interface KulaknoContextValue {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'key'>) => void;
  updateCartQty: (key: string, jumlah: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  favoritIds: string[];
  toggleFavorit: (produkId: string) => void;
  isFavorit: (produkId: string) => boolean;
  recentIds: string[];
  recordRecentView: (produkId: string) => void;
  compareIds: string[];
  toggleCompare: (produkId: string) => void;
  removeCompare: (produkId: string) => void;
  clearCompare: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const KulaknoContext = createContext<KulaknoContextValue | null>(null);

const CART_KEY = 'kulakno_cart_v1';
const FAV_KEY = 'kulakno_favs_v1';
const RECENT_KEY = 'kulakno_recent_v1';
const COMPARE_KEY = 'kulakno_compare_v1';
const THEME_KEY = 'kulakno_theme_v1';

export function KulaknoProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [favoritIds, setFavoritIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));

      const savedFav = localStorage.getItem(FAV_KEY);
      if (savedFav) setFavoritIds(JSON.parse(savedFav));

      const savedRecent = localStorage.getItem(RECENT_KEY);
      if (savedRecent) setRecentIds(JSON.parse(savedRecent));

      const savedCompare = localStorage.getItem(COMPARE_KEY);
      if (savedCompare) setCompareIds(JSON.parse(savedCompare));

      const savedTheme = localStorage.getItem(THEME_KEY);
      const initialTheme = savedTheme === 'dark' ? 'dark' : 'light';
      setTheme(initialTheme);
      document.documentElement.classList.toggle('dark', initialTheme === 'dark');
    } catch {
      // Ignore storage read errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(favoritIds));
    } catch {}
  }, [favoritIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentIds));
    } catch {}
  }, [recentIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(compareIds));
    } catch {}
  }, [compareIds, hydrated]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {}
      return next;
    });
  }, []);

  const addToCart = useCallback(
    (incoming: Omit<CartItem, 'key'>) => {
      if (incoming.stokSlot <= 0) {
        showToast('Slot item ini sedang habis.');
        return;
      }
      const key = `${incoming.produkId}::${incoming.varianId || 'default'}`;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(
            incoming.stokSlot,
            updated[idx].jumlah + Math.max(1, incoming.jumlah)
          );
          updated[idx] = { ...updated[idx], jumlah: nextQty, harga: incoming.harga };
          return updated;
        }
        return [
          ...prev,
          {
            ...incoming,
            key,
            jumlah: Math.min(incoming.stokSlot, Math.max(1, incoming.jumlah)),
          },
        ];
      });
      showToast(`"${incoming.nama}" ditambahkan ke keranjang kulakan.`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((key: string, jumlah: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          const clamped = Math.max(0, Math.min(item.stokSlot, jumlah));
          return { ...item, jumlah: clamped };
        })
        .filter((item) => item.jumlah > 0)
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleFavorit = useCallback(
    (produkId: string) => {
      setFavoritIds((prev) => {
        const exists = prev.includes(produkId);
        const next = exists ? prev.filter((id) => id !== produkId) : [produkId, ...prev];
        showToast(
          exists
            ? 'Dihapus dari daftar belanja rutin.'
            : 'Disimpan ke daftar belanja rutin (Favorit).'
        );
        return next;
      });
    },
    [showToast]
  );

  const isFavorit = useCallback(
    (produkId: string) => favoritIds.includes(produkId),
    [favoritIds]
  );

  const recordRecentView = useCallback((produkId: string) => {
    setRecentIds((prev) => {
      const next = [produkId, ...prev.filter((id) => id !== produkId)].slice(0, 6);
      return next;
    });
  }, []);

  const toggleCompare = useCallback(
    (produkId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(produkId)) {
          showToast('Item dihapus dari perbandingan.');
          return prev.filter((id) => id !== produkId);
        }
        if (prev.length >= 2) {
          showToast('Maksimal 2 item dapat dibandingkan sekaligus. Hapus 1 pilihan dulu.');
          return prev;
        }
        const next = [...prev, produkId];
        showToast(
          next.length === 2
            ? '2 item siap dibandingkan di halaman Bandingkan.'
            : '1 item dipilih. Pilih 1 item lagi untuk membandingkan.'
        );
        return next;
      });
    },
    [showToast]
  );

  const removeCompare = useCallback((produkId: string) => {
    setCompareIds((prev) => prev.filter((id) => id !== produkId));
  }, []);

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.jumlah, 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.harga * item.jumlah, 0),
    [cart]
  );

  const value: KulaknoContextValue = {
    cart,
    cartCount,
    cartTotal,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    favoritIds,
    toggleFavorit,
    isFavorit,
    recentIds,
    recordRecentView,
    compareIds,
    toggleCompare,
    removeCompare,
    clearCompare,
    theme,
    toggleTheme,
    toast,
    showToast,
  };

  return (
    <KulaknoContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-4 bottom-4 z-50 max-w-sm rounded-lg border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          {toast}
        </div>
      )}
    </KulaknoContext.Provider>
  );
}

export function useKulakno() {
  const ctx = useContext(KulaknoContext);
  if (!ctx) {
    throw new Error('useKulakno must be used inside KulaknoProvider');
  }
  return ctx;
}
