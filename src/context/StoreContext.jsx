 import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { DEFAULT_API_CONFIG, fetchStoreConfig } from '../lib/api';

const CART_STORAGE_KEY = 'humn_cart_v1';
const LAST_ORDER_STORAGE_KEY = 'humn_last_order_v1';

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function readSessionOrder() {
  try {
    const raw = window.sessionStorage.getItem(LAST_ORDER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage(CART_STORAGE_KEY, []));
  const [lastOrder, setLastOrderState] = useState(() => readSessionOrder());
  const [apiConfig, setApiConfig] = useState(DEFAULT_API_CONFIG);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [cartPulse, setCartPulse] = useState(0);

  useEffect(() => {
    let active = true;
    fetchStoreConfig().then((cfg) => {
      if (active) setApiConfig(cfg);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore private browsing quota errors
    }
  }, [cart]);

  const setLastOrder = useCallback((order) => {
    setLastOrderState(order);
    try {
      if (order) {
        window.sessionStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order));
      } else {
        window.sessionStorage.removeItem(LAST_ORDER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const showToast = useCallback((message, subtext = '') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, subtext }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToCart = useCallback(
    (product, size = 'M', quantity = 1, options = {}) => {
      const { openDrawer = true, silent = false, colorName } = options;
      const chosenColor = colorName || product.colorName;
      const itemKey = `${product.id}__${chosenColor}__${size}`;

      setCart((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === itemKey);
        if (existingIndex > -1) {
          return prev.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
              : item
          );
        }
        return [
          ...prev,
          {
            key: itemKey,
            id: product.id,
            slug: product.slug,
            name: product.name,
            themeLine: product.themeLine,
            price: product.price,
            compareAtPrice: product.compareAtPrice,
            image: product.images.primary,
            altText: product.images.altText,
            colorName: chosenColor,
            size,
            quantity,
          },
        ];
      });

      setCartPulse((n) => n + 1);

      if (!silent) {
        showToast(`Added ${product.name}`, `${chosenColor} • Size ${size} • Qty ${quantity}`);
      }
      if (openDrawer) {
        setIsSearchOpen(false);
        setIsCartOpen(true);
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((itemKey, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === itemKey
            ? { ...item, quantity: Math.min(10, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((itemKey) => {
    setCart((prev) => prev.filter((item) => item.key !== itemKey));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartSubtotal,
      cartPulse,
      apiConfig,
      lastOrder,
      setLastOrder,
      isCartOpen,
      setIsCartOpen,
      isSearchOpen,
      setIsSearchOpen,
      quickViewProduct,
      setQuickViewProduct,
      toasts,
      showToast,
      dismissToast,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
    }),
    [
      cart,
      cartCount,
      cartSubtotal,
      cartPulse,
      apiConfig,
      lastOrder,
      setLastOrder,
      isCartOpen,
      isSearchOpen,
      quickViewProduct,
      toasts,
      showToast,
      dismissToast,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
