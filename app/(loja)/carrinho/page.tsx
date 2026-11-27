"use client";
import Link from "next/link";
import { useCart } from "@/components/cart";
import { money } from "@/lib/format";

export default function CartPage() {
  const { items, setQty, remove, subtotal } = useCart();
  if (!items.length)
    return (
      <div className="container-x py-20 text-center">
        <h1 className="text-3xl font-black uppercase">Seu carrinho está vazio</h1>
        <Link href="/busca" className="btn mt-6">Ver produtos</Link>
      </div>
    );
  return (
    <div className="container-x grid gap-10 py-10 md:grid-cols-[1fr_360px]">
      <ul className="divide-y border-y">
        {items.map((i) => (
          <li key={i.variantId} className="flex items-center gap-4 py-4">
            {i.image && <img src={i.image} alt="" className="h-24 w-20 object-cover" />}
            <div className="flex-1">
              <Link href={`/produto/${i.slug}`} className="font-medium">{i.name}</Link>
              <p className="text-sm text-gray-500">Tamanho {i.size} · {money(i.price)}</p>
            </div>
            <input type="number" min={1} max={i.stock} value={i.quantity} onChange={(e) => setQty(i.variantId, Number(e.target.value))} className="input w-20" />
            <button onClick={() => remove(i.variantId)} className="text-sm text-red-600">Remover</button>
          </li>
        ))}
      </ul>
      <aside className="h-fit bg-gray-50 p-6">
        <div className="flex justify-between font-bold"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <Link href="/checkout" className="btn mt-6 w-full">Finalizar compra</Link>
      </aside>
    </div>
  );
}
