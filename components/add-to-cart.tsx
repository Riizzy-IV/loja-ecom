"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart, type CartItem } from "./cart";

export function AddToCart({ product }: { product: Omit<CartItem, "quantity"> }) {
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  if (product.stock <= 0) return <button disabled className="btn w-full opacity-50">Esgotado</button>;
  return (
    <div className="flex gap-3">
      <input type="number" min={1} max={product.stock} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="input w-20" />
      <button className="btn flex-1" onClick={() => { add(product, qty); router.push("/carrinho"); }}>Adicionar ao carrinho</button>
    </div>
  );
}
