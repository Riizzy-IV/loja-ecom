"use client";
import Link from "next/link";
import { useCart } from "./cart";
import { money } from "@/lib/format";
import { store } from "@/store.config";

export function CartBadge() {
  const { count, setOpen } = useCart();
  return (
    <button onClick={() => setOpen(true)} className="relative p-2" aria-label="Abrir carrinho">
      <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
        <path d="M6 7h12l-1 13H7L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">{count}</span>
      )}
    </button>
  );
}

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove, subtotal } = useCart();
  const goal = store.shipping.freeAbove;
  const pct = Math.min(100, Math.round((subtotal / goal) * 100));

  return (
    <>
      <div onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-black/50 transition ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <aside className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white transition-transform ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b p-4">
          <p className="font-bold uppercase tracking-wider">Carrinho</p>
          <button onClick={() => setOpen(false)} className="text-2xl leading-none">×</button>
        </div>
        <div className="border-b p-4 text-sm">
          {subtotal >= goal
            ? <p className="font-semibold text-green-700">Você ganhou frete grátis!</p>
            : <p>Faltam <b>{money(goal - subtotal)}</b> para <b>frete grátis</b></p>}
          <div className="mt-2 h-1.5 rounded bg-gray-200"><div className="h-full rounded bg-green-600 transition-all" style={{ width: `${pct}%` }} /></div>
        </div>
        <ul className="flex-1 divide-y overflow-y-auto">
          {items.map((i) => (
            <li key={i.variantId} className="flex gap-3 p-4">
              {i.image && <img src={i.image} alt="" className="h-24 w-20 object-cover" />}
              <div className="flex-1 text-sm">
                <Link href={`/produto/${i.slug}`} onClick={() => setOpen(false)} className="font-medium">{i.name}</Link>
                <p className="text-gray-500">Tamanho: {i.size}</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center border">
                    <button className="px-2" onClick={() => setQty(i.variantId, i.quantity - 1)}>−</button>
                    <span className="w-6 text-center">{i.quantity}</span>
                    <button className="px-2" onClick={() => setQty(i.variantId, i.quantity + 1)}>+</button>
                  </div>
                  <button onClick={() => remove(i.variantId)} className="text-xs text-gray-400 underline">remover</button>
                </div>
              </div>
              <p className="text-sm font-semibold">{money(i.price * i.quantity)}</p>
            </li>
          ))}
          {!items.length && <li className="p-10 text-center text-gray-500">Seu carrinho está vazio.</li>}
        </ul>
        {items.length > 0 && (
          <div className="space-y-3 border-t p-4">
            <div className="flex justify-between font-bold"><span>Subtotal</span><span>{money(subtotal)}</span></div>
            <Link href="/checkout" onClick={() => setOpen(false)} className="btn w-full">Finalizar compra</Link>
            <button onClick={() => setOpen(false)} className="w-full text-center text-sm underline">Continuar comprando</button>
          </div>
        )}
      </aside>
    </>
  );
}
