"use client";
import { createContext, useContext, useEffect, useState } from "react";

export type CartItem = { productId: string; name: string; price: number; image?: string; slug: string; quantity: number; stock: number };
type Ctx = {
  items: CartItem[]; count: number; subtotal: number;
  add: (i: Omit<CartItem, "quantity">, qty?: number) => void;
  setQty: (id: string, qty: number) => void; remove: (id: string) => void; clear: () => void;
};
const CartCtx = createContext<Ctx | null>(null);
const KEY = "cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch {} }, []);
  const save = (next: CartItem[]) => { setItems(next); localStorage.setItem(KEY, JSON.stringify(next)); };

  const add: Ctx["add"] = (i, qty = 1) => {
    const ex = items.find((x) => x.productId === i.productId);
    save(ex ? items.map((x) => x.productId === i.productId ? { ...x, quantity: Math.min(x.quantity + qty, i.stock) } : x)
            : [...items, { ...i, quantity: Math.min(qty, i.stock) }]);
  };
  const setQty = (id: string, qty: number) =>
    save(items.map((x) => (x.productId === id ? { ...x, quantity: Math.max(1, Math.min(qty, x.stock)) } : x)));
  const remove = (id: string) => save(items.filter((x) => x.productId !== id));
  const clear = () => save([]);

  return (
    <CartCtx.Provider value={{ items, add, setQty, remove, clear,
      count: items.reduce((s, i) => s + i.quantity, 0), subtotal: items.reduce((s, i) => s + i.price * i.quantity, 0) }}>
      {children}
    </CartCtx.Provider>
  );
}
export const useCart = () => { const c = useContext(CartCtx); if (!c) throw new Error("CartProvider ausente"); return c; };
