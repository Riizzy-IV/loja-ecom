"use client";
import Link from "next/link";
import { useCart } from "./cart";
export function CartBadge() {
  const { count } = useCart();
  return (
    <Link href="/carrinho" className="relative rounded-full border px-4 py-2 text-sm font-medium hover:bg-gray-50">
      Carrinho{count > 0 && <span className="ml-2 rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs text-white">{count}</span>}
    </Link>
  );
}
