"use client";
import { createContext, useContext, useEffect, useState } from "react";

export type CartItem = {
  variantId: string; productId: string; name: string; size: string;
  price: number; image?: string; slug: string; quantity: number; stock: number;
};
type Ctx = {
  items: CartItem[]; count: number; subtotal: number; open: boolean; setOpen: (o: boolean) => void;
  add: (i: Omit<CartItem, "quantity">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void; remove: (variantId: string) => void; clear: () => void;
};
const CartCtx = createContext<Ctx | null>(null);
const KEY = "piolho_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch {} }, []);
  const save = (next: CartItem[]) => { setItems(next); localStorage.setItem(KEY, JSON.stringify(next)); };

  const add: Ctx["add"] = (i, qty = 1) => {
    const ex = items.find((x) => x.variantId === i.variantId);
    save(ex
      ? items.map((x) => (x.variantId === i.variantId ? { ...x, quantity: Math.min(x.quantity + qty, i.stock) } : x))
      : [...items, { ...i, quantity: Math.min(qty, i.stock) }]);
    setOpen(true);
  };
  const setQty = (id: string, qty: number) =>
    save(items.map((x) => (x.variantId === id ? { ...x, quantity: Math.max(1, Math.min(qty, x.stock)) } : x)));
  const remove = (id: string) => save(items.filter((x) => x.variantId !== id));
  const clear = () => save([]);

  return (
    <CartCtx.Provider value={{
      items, add, setQty, remove, clear, open, setOpen,
      count: items.reduce((s, i) => s + i.quantity, 0),
      subtotal: items.reduce((s, i) => s + i.price * i.quantity, 0),
    }}>
      {children}
    </CartCtx.Provider>
  );
}
export const useCart = () => { const c = useContext(CartCtx); if (!c) throw new Error("CartProvider ausente"); return c; };
