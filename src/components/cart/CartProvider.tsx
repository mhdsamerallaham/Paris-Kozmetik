"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from "react";
import { STORE_CONFIG } from "@/lib/store-config";

export type ShippingMethod = "standard" | "same_day";

export interface CartItem {
  productId: string;
  slug: string;
  nameAr: string;
  nameTr: string;
  image: string;
  priceTry: number;
  priceVerified: boolean;
  stock: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotalTry: number;
  shippingMethod: ShippingMethod;
  setShippingMethod: (method: ShippingMethod) => void;
  shippingFeeTry: number;
  totalTry: number;
  freeShippingRemainingTry: number;
  hasUnverifiedPrices: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => boolean;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "paris_kozmetik_cart_v1";
const EMPTY_ITEMS: CartItem[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedSnapshot: CartItem[] = EMPTY_ITEMS;

function readStorageSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = EMPTY_ITEMS;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw);
    cachedSnapshot = Array.isArray(parsed) ? parsed : EMPTY_ITEMS;
    return cachedSnapshot;
  } catch {
    return EMPTY_ITEMS;
  }
}

function writeStorage(nextItems: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(nextItems);
    cachedRaw = serialized;
    cachedSnapshot = nextItems;
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribe,
    readStorageSnapshot,
    () => EMPTY_ITEMS
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethod>("standard");

  const addItem = useCallback(
    (incoming: Omit<CartItem, "quantity">, qty = 1): boolean => {
      if (incoming.stock <= 0 || qty <= 0) return false;
      const current = readStorageSnapshot();
      const existing = current.find((i) => i.productId === incoming.productId);
      if (existing) {
        const nextQty = Math.min(incoming.stock, existing.quantity + qty);
        if (nextQty === existing.quantity) {
          setIsDrawerOpen(true);
          return false;
        }
        writeStorage(
          current.map((i) =>
            i.productId === incoming.productId
              ? { ...i, ...incoming, quantity: nextQty }
              : i
          )
        );
      } else {
        writeStorage([
          ...current,
          { ...incoming, quantity: Math.min(incoming.stock, qty) },
        ]);
      }
      setIsDrawerOpen(true);
      return true;
    },
    []
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const current = readStorageSnapshot();
    if (quantity <= 0) {
      writeStorage(current.filter((i) => i.productId !== productId));
      return;
    }
    writeStorage(
      current.map((i) =>
        i.productId === productId
          ? { ...i, quantity: Math.min(i.stock, quantity) }
          : i
      )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    const current = readStorageSnapshot();
    writeStorage(current.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeStorage([]);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotalTry = items.reduce(
      (sum, i) => sum + i.priceTry * i.quantity,
      0
    );
    const hasUnverifiedPrices = items.some((i) => !i.priceVerified);
    const freeShippingRemainingTry = Math.max(
      0,
      STORE_CONFIG.shipping.freeThresholdTry - subtotalTry
    );
    const shippingFeeTry =
      items.length === 0 || shippingMethod === "same_day"
        ? 0
        : subtotalTry >= STORE_CONFIG.shipping.freeThresholdTry
          ? 0
          : STORE_CONFIG.shipping.flatFeeTry;
    // Shipping fee (if any) is paid at the door upon delivery, NOT added to the bank transfer total.
    const totalTry = subtotalTry;

    return {
      items,
      totalCount,
      subtotalTry,
      shippingMethod,
      setShippingMethod,
      shippingFeeTry,
      totalTry,
      freeShippingRemainingTry,
      hasUnverifiedPrices,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [
    items,
    isDrawerOpen,
    shippingMethod,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
