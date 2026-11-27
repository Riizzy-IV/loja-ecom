"use client";
import Link from "next/link";
import { useCart } from "@/components/cart";
import { money } from "@/lib/format";
import { store } from "@/store.config";

export default function CartPage() {
  const { items, setQty, remove, subtotal } = useCart();
  const missing = store.shipping.freeAbove - subtotal;

  if (!items.length)
    return (
      <div className="container-x py-20 text-center">
        <h1 className="text-3xl font-black">Seu carrinho está vazio</h1>
        <Link href="/busca" className="btn mt-6">Ver produtos</Link>
      </div>
    );

  return (
    <div className="container-x grid gap-10 py-10 md:grid-cols-[1fr_360px]">
      <div>
        <h1 className="text-3xl font-black">Carrinho</h1>
        <ul className="mt-6 divide-y border-y">
          {items.map((i) => (
            <li key={i.productId} className="flex items-center gap-4 py-4">
              {i.image && <img src={i.image} alt="" className="h-20 w-20 rounded-lg object-cover" />}
              <div className="flex-1">
                <Link href={`/produto/${i.slug}`} className="font-medium">{i.name}</Link>
                <p className="text-sm text-gray-500">{money(i.price)}</p>
              </div>
              <input type="number" min={1} max={i.stock} value={i.quantity}
                onChange={(e) => setQty(i.productId, Number(e.target.value))} className="input w-20" />
              <p className="w-24 text-right font-semibold">{money(i.price * i.quantity)}</p>
              <button onClick={() => remove(i.productId)} className="text-sm text-red-600">Remover</button>
            </li>
          ))}
        </ul>
      </div>
      <aside className="card h-fit">
        <div className="flex justify-between"><span>Subtotal</span><span className="font-semibold">{money(subtotal)}</span></div>
        <p className="mt-2 text-sm text-gray-500">
          {missing > 0 ? `Faltam ${money(missing)} para frete grátis` : "Você ganhou frete grátis!"}
        </p>
        <Link href="/checkout" className="btn mt-6 w-full">Finalizar compra</Link>
        <Link href="/busca" className="mt-3 block text-center text-sm text-gray-500">Continuar comprando</Link>
      </aside>
    </div>
  );
}
