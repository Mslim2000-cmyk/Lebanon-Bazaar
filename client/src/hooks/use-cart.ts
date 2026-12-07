import { useState, useEffect, useCallback } from "react";

export interface CartItem {
  productId: string;
  sellerId: string;
  name: string;
  price: string;
  image: string;
  quantity: number;
}

const CART_KEY = "cart";
const CART_EVENT = "souq-cart-updated";

export function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: items }));
}

export function addItemToCart(item: Omit<CartItem, "quantity">, quantity = 1): CartItem[] {
  const cart = readCart();
  const existing = cart.find((c) => c.productId === item.productId);
  const next = existing
    ? cart.map((c) =>
        c.productId === item.productId
          ? { ...c, quantity: c.quantity + quantity }
          : c
      )
    : [...cart, { ...item, quantity }];
  writeCart(next);
  return next;
}

export function useCart() {
  const [items, setItems] = useState<CartItem[]>(() => readCart());

  useEffect(() => {
    const sync = () => setItems(readCart());
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const addItem = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    return addItemToCart(item, quantity);
  }, []);

  const updateQuantity = useCallback((productId: string, delta: number) => {
    const next = readCart().map((item) =>
      item.productId === productId
        ? { ...item, quantity: Math.max(1, item.quantity + delta) }
        : item
    );
    writeCart(next);
  }, []);

  const removeItem = useCallback((productId: string) => {
    const next = readCart().filter((item) => item.productId !== productId);
    writeCart(next);
  }, []);

  const clearCart = useCallback(() => {
    writeCart([]);
  }, []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  return {
    items,
    itemCount,
    subtotal,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
}

