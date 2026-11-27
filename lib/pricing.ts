import { db } from "@/lib/db";
import { store } from "@/store.config";

export type CartLine = { variantId: string; quantity: number };

/** Recalcula tudo no servidor (nunca confie no preço vindo do navegador). */
export async function quote(lines: CartLine[], couponCode?: string, paymentMethod?: string, delivery = "shipping") {
  const variants = await db.variant.findMany({
    where: { id: { in: lines.map((l) => l.variantId) }, product: { active: true } },
    include: { product: true },
  });
  const items = lines
    .map((l) => ({ l, v: variants.find((v) => v.id === l.variantId) }))
    .filter((x) => x.v && x.v.stock > 0)
    .map(({ l, v }) => ({ variant: v!, product: v!.product, quantity: Math.max(1, Math.min(l.quantity, v!.stock)) }));

  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const shipping = delivery === "pickup" || subtotal === 0 || subtotal >= store.shipping.freeAbove ? 0 : store.shipping.flatRate;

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
