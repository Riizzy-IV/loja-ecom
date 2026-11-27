import { db } from "@/lib/db";
import { store } from "@/store.config";

export type CartLine = { productId: string; quantity: number };

/** Recalcula tudo no servidor (nunca confie no preço vindo do navegador). */
export async function quote(lines: CartLine[], couponCode?: string, paymentMethod?: string) {
  const ids = lines.map((l) => l.productId);
  const products = await db.product.findMany({ where: { id: { in: ids }, active: true } });
  const items = lines
    .map((l) => ({ line: l, p: products.find((p) => p.id === l.productId) }))
    .filter((x) => x.p)
    .map(({ line, p }) => ({ product: p!, quantity: Math.max(1, Math.min(line.quantity, p!.stock)) }))
    .filter((i) => i.quantity > 0);

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= store.shipping.freeAbove ? 0 : store.shipping.flatRate;

  let discount = 0;
  let coupon: { code: string } | null = null;
  if (couponCode) {
    const c = await db.coupon.findUnique({ where: { code: couponCode.toUpperCase().trim() } });
    if (c && c.active && (!c.expiresAt || c.expiresAt > new Date()) && subtotal >= c.minTotal) {
      discount += c.type === "percent" ? Math.round((subtotal * c.value) / 100) : c.value;
      coupon = c;
    }
  }
  const pm = store.paymentMethods.find((m) => m.id === paymentMethod);
  if (pm?.discountPercent) discount += Math.round(((subtotal - discount) * pm.discountPercent) / 100);
  discount = Math.min(discount, subtotal);

  return { items, subtotal, shipping, discount, total: subtotal - discount + shipping, coupon };
}
