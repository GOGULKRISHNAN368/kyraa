import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Product, ProductColor, ProductSize } from '../types/product';
import { useAuth } from './AuthContext';
import { BagSummary, checkoutApi } from '../services/checkoutService';
import { normalizeProduct } from '../services/productService';

export interface CartItem {
  id: string;
  product: Product;
  selectedSize: ProductSize;
  selectedColor: ProductColor;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  isLoading: boolean;
  isUpdating: boolean;
  addToCart: (product: Product, size: ProductSize, color: ProductColor, quantity?: number) => Promise<boolean>;
  removeFromCart: (itemId: string) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  syncCart: (guestItems?: CartItem[]) => Promise<void>;
  refreshCart: (couponCode?: string) => Promise<BagSummary | null>;
  cartError: string | null;
  clearCartError: () => void;
  totalCount: number;
  subtotal: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const CART_STORAGE_KEY = 'kyraa_cart_items_v1';

const fromServerBag = (bag: BagSummary): CartItem[] =>
  bag.items.map((item) => {
    const product = normalizeProduct(item.product);
    const color = product.colours.find((entry) => entry.name === item.color) || product.colours[0];
    return {
      id: item.id,
      product,
      selectedSize: item.size as ProductSize,
      selectedColor: color,
      quantity: item.quantity
    };
  });

const readGuestBag = (): CartItem[] => {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is CartItem =>
      Boolean(
        item &&
        typeof item.id === 'string' &&
        item.product &&
        typeof item.product.id === 'string' &&
        typeof item.product.name === 'string' &&
        typeof item.selectedSize === 'string' &&
        item.selectedColor &&
        typeof item.selectedColor.name === 'string' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
      )
    );
  } catch (error) {
    console.error('[Bag] Could not restore the guest bag:', error);
    return [];
  }
};

const getLocalItemId = (product: Product, size: ProductSize, color: ProductColor) =>
  `${product.id}-${size}-${color.name}`;

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [storageLoaded, setStorageLoaded] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const syncPromiseRef = useRef<Promise<void> | null>(null);

  useEffect(() => {
    setItems(readGuestBag());
    setStorageLoaded(true);
  }, []);

  const syncCart = useCallback((guestItems?: CartItem[]) => {
    if (syncPromiseRef.current) return syncPromiseRef.current;
    const operation = (async () => {
      setIsSyncing(true);
      try {
        const savedGuestItems = guestItems || readGuestBag();
        const bag = savedGuestItems.length
          ? await checkoutApi.mergeBag(savedGuestItems)
          : await checkoutApi.getBag();
        setItems(fromServerBag(bag));
        localStorage.removeItem(CART_STORAGE_KEY);
        setCartError(null);
      } finally {
        setIsSyncing(false);
      }
    })();
    syncPromiseRef.current = operation;
    void operation.finally(() => {
      if (syncPromiseRef.current === operation) syncPromiseRef.current = null;
    }).catch(() => undefined);
    return operation;
  }, []);

  useEffect(() => {
    if (!storageLoaded || isAuthLoading) return;
    if (user) {
      void syncCart().catch((error: unknown) => {
        console.error('[Bag] Could not sync the customer bag:', error);
        setCartError(error instanceof Error ? error.message : 'Your bag could not be synced.');
      });
    } else {
      setItems(readGuestBag());
    }
  }, [storageLoaded, isAuthLoading, user, syncCart]);

  useEffect(() => {
    if (!storageLoaded || user) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('[Bag] Could not save the guest bag:', error);
      setCartError('Your bag could not be saved on this device.');
    }
  }, [items, storageLoaded, user]);

  const applyBagMutation = useCallback(async (mutation: () => Promise<BagSummary>) => {
    setIsUpdating(true);
    try {
      const bag = await mutation();
      setItems(fromServerBag(bag));
      setCartError(null);
      return true;
    } catch (error) {
      setCartError(error instanceof Error ? error.message : 'Your bag could not be updated.');
      return false;
    } finally {
      setIsUpdating(false);
    }
  }, []);

  const addToCart = useCallback(async (
    product: Product,
    size: ProductSize,
    color: ProductColor,
    quantity = 1
  ) => {
    const itemId = getLocalItemId(product, size, color);
    if (user) {
      const item: CartItem = { id: itemId, product, selectedSize: size, selectedColor: color, quantity };
      const added = await applyBagMutation(() => checkoutApi.addBagItem(item));
      if (added) setIsCartOpen(true);
      return added;
    }

    setItems((previous) => {
      const existing = previous.find((item) => item.id === itemId);
      if (existing) {
        return previous.map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...previous, { id: itemId, product, selectedSize: size, selectedColor: color, quantity }];
    });
    setCartError(null);
    setIsCartOpen(true);
    return true;
  }, [applyBagMutation, user]);

  const removeFromCart = useCallback(async (itemId: string) => {
    if (user) return applyBagMutation(() => checkoutApi.removeBagItem(itemId));
    setItems((previous) => previous.filter((item) => item.id !== itemId));
    return true;
  }, [applyBagMutation, user]);

  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    if (quantity <= 0) return removeFromCart(itemId);
    if (user) return applyBagMutation(() => checkoutApi.updateBagItem(itemId, quantity));
    setItems((previous) =>
      previous.map((item) => (item.id === itemId ? { ...item, quantity } : item))
    );
    return true;
  }, [applyBagMutation, removeFromCart, user]);

  const clearCart = useCallback(async () => {
    if (user) {
      const cleared = await applyBagMutation(() => checkoutApi.clearBag());
      if (!cleared) return false;
    } else {
      setItems([]);
    }
    return true;
  }, [applyBagMutation, user]);

  const refreshCart = useCallback(async (couponCode = '') => {
    if (!user) return null;
    try {
      const bag = await checkoutApi.getBag(couponCode);
      setItems(fromServerBag(bag));
      setCartError(null);
      return bag;
    } catch (error) {
      setCartError(error instanceof Error ? error.message : 'Your bag could not be refreshed.');
      return null;
    }
  }, [user]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isLoading: !storageLoaded || isAuthLoading || isSyncing,
        isUpdating,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        syncCart,
        refreshCart,
        cartError,
        clearCartError: () => setCartError(null),
        totalCount,
        subtotal,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        toggleCart: () => setIsCartOpen((previous) => !previous)
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
