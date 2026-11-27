"use client";
import { useState } from "react";
import { useCart } from "./cart";

type V = { id: string; size: string; stock: number };
type P = { productId: string; name: string; price: number; image?: string; slug: string };

export function AddToCart({ product, variants }: { product: P; variants: V[] }) {
  const { add } = useCart();
  const firstAvailable = variants.find((v) => v.stock > 0);
  const [sel, setSel] = useState<V | undefined>(variants.length === 1 ? firstAvailable : undefined);
  const [warn, setWarn] = useState(false);

  if (!firstAvailable) return <button disabled className="btn w-full opacity-50">Esgotado</button>;

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm">Tamanho: <b>{sel?.size ?? "selecione"}</b></p>
        <div className="flex flex-wrap gap-2">
          {variants.map((v) => (
            <button key={v.id} type="button" disabled={v.stock <= 0} onClick={() => { setSel(v); setWarn(false); }}
              className={`min-w-12 border px-3 py-2 text-sm font-medium transition
                ${sel?.id === v.id ? "border-black bg-black text-white" : "border-gray-300 hover:border-black"}
                ${v.stock <= 0 ? "cursor-not-allowed text-gray-300 line-through" : ""}`}>
              {v.size}
            </button>
          ))}
        </div>
        {sel && sel.stock <= 3 && <p className="mt-2 text-xs font-semibold text-[var(--accent)]">Últimas {sel.stock} unidades neste tamanho!</p>}
        {warn && <p className="mt-2 text-xs text-red-600">Escolha um tamanho.</p>}
      </div>
      <button className="btn w-full !py-4 uppercase tracking-wider"
        onClick={() => (sel ? add({ ...product, variantId: sel.id, size: sel.size, stock: sel.stock }) : setWarn(true))}>
        Comprar
      </button>
    </div>
  );
}
