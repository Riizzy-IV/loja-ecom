import Link from "next/link";
import type { Product } from "@prisma/client";
import { money, parseImages } from "@/lib/format";

export function ProductCard({ p }: { p: Product }) {
  const img = parseImages(p.images)[0];
  const off = p.comparePrice && p.comparePrice > p.price ? Math.round((1 - p.price / p.comparePrice) * 100) : 0;
  return (
    <Link href={`/produto/${p.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-[var(--radius)] bg-gray-100">
        {img && <img src={img} alt={p.name} className="h-full w-full object-cover transition group-hover:scale-105" />}
        {off > 0 && <span className="absolute left-2 top-2 rounded-full bg-[var(--accent)] px-2 py-1 text-xs font-bold text-white">-{off}%</span>}
        {p.stock <= 0 && <span className="absolute inset-0 grid place-items-center bg-white/70 font-semibold">Esgotado</span>}
      </div>
      <h3 className="mt-3 text-sm font-medium">{p.name}</h3>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="font-bold">{money(p.price)}</span>
        {off > 0 && <span className="text-sm text-gray-400 line-through">{money(p.comparePrice!)}</span>}
      </div>
    </Link>
  );
}
