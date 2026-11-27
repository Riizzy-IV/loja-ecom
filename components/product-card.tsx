import Link from "next/link";
import type { Product, Variant } from "@prisma/client";
import { discountPct, installments, money, parseImages, pixPrice } from "@/lib/format";

export type CardProduct = Product & { variants: Variant[] };

export function ProductCard({ p }: { p: CardProduct }) {
  const [img, hover] = parseImages(p.images);
  const off = discountPct(p.price, p.comparePrice);
  const soldOut = p.variants.every((v) => v.stock <= 0);
  return (
    <Link href={`/produto/${p.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        {img && <img src={img} alt={p.name} className={`absolute inset-0 h-full w-full object-cover transition duration-500 ${hover ? "group-hover:opacity-0" : "group-hover:scale-105"}`} />}
        {hover && <img src={hover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-500 group-hover:opacity-100" />}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {off > 0 && <span className="bg-[var(--accent)] px-2 py-1 text-[11px] font-bold text-white">-{off}% OFF</span>}
        </div>
        {soldOut && <span className="absolute inset-x-0 bottom-0 bg-black/80 py-2 text-center text-xs font-bold uppercase text-white">Esgotado</span>}
        {!soldOut && (
          <div className="absolute inset-x-0 bottom-0 flex translate-y-full justify-center gap-1 bg-white/95 py-2 transition group-hover:translate-y-0">
            {p.variants.map((v) => (
              <span key={v.id} className={`px-1.5 text-xs ${v.stock > 0 ? "font-semibold" : "text-gray-300 line-through"}`}>{v.size}</span>
            ))}
          </div>
        )}
      </div>
      <h3 className="mt-3 line-clamp-2 text-sm">{p.name}</h3>
      <div className="mt-1 flex items-baseline gap-2">
        {off > 0 && <span className="text-xs text-gray-400 line-through">{money(p.comparePrice!)}</span>}
        <span className="font-bold">{money(p.price)}</span>
      </div>
      <p className="text-xs text-gray-500">{installments(p.price).label}</p>
      <p className="text-xs font-semibold text-green-700">{money(pixPrice(p.price))} no PIX</p>
    </Link>
  );
}
