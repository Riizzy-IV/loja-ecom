"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { quote, type CartLine } from "@/lib/pricing";
import { createPayment } from "@/lib/payment";
import { store } from "@/store.config";

export async function previewTotals(lines: CartLine[], coupon?: string, paymentMethod?: string, delivery?: string) {
  const q = await quote(lines, coupon, paymentMethod, delivery);
  return { subtotal: q.subtotal, shipping: q.shipping, discount: q.discount, total: q.total, couponValid: !!q.coupon };
}

const customer = z.object({
  customerName: z.string().min(3, "Informe seu nome"),
  customerEmail: z.string().email("E-mail inválido"),
  customerPhone: z.string().min(10, "Telefone inválido"),
  document: z.string().regex(/^\d{11}$/, "CPF deve ter 11 dígitos"),
  paymentMethod: z.string(),
  coupon: z.string().optional(),
  delivery: z.enum(["shipping", "pickup"]),
});
const address = z.object({
  zip: z.string().regex(/^\d{8}$/, "CEP deve ter 8 dígitos"),
  street: z.string().min(2, "Informe a rua"),
  numberAddr: z.string().min(1, "Informe o número"),
  complement: z.string().optional(),
  district: z.string().min(2, "Informe o bairro"),
  city: z.string().min(2, "Informe a cidade"),
  state: z.string().length(2, "UF com 2 letras"),
});

export type CheckoutResult = { ok: true; redirectUrl: string } | { ok: false; error: string };

export async function createOrder(lines: CartLine[], form: Record<string, string>): Promise<CheckoutResult> {
  const delivery = form.delivery === "pickup" && store.pickup.enabled ? "pickup" : "shipping";
  const c = customer.safeParse({ ...form, delivery, document: (form.document ?? "").replace(/\D/g, "") });
  if (!c.success) return { ok: false, error: c.error.issues[0].message };

  let addr: z.infer<typeof address>;
  if (delivery === "pickup") {
    addr = { zip: "00000000", street: "RETIRADA NA LOJA", numberAddr: "-", district: "-", city: "São Paulo", state: "SP" };
  } else {
    const a = address.safeParse({ ...form, zip: (form.zip ?? "").replace(/\D/g, ""), state: (form.state ?? "").toUpperCase() });
    if (!a.success) return { ok: false, error: a.error.issues[0].message };
    addr = a.data;
  }

  const { coupon, ...data } = c.data;
  const q = await quote(lines, coupon, data.paymentMethod, delivery);
  if (!q.items.length) return { ok: false, error: "Carrinho vazio ou produtos indisponíveis." };

  try {
    const order = await db.$transaction(async (tx) => {
      for (const i of q.items) {
        const r = await tx.variant.updateMany({ where: { id: i.variant.id, stock: { gte: i.quantity } }, data: { stock: { decrement: i.quantity } } });
        if (r.count === 0) throw new Error(`Estoque insuficiente: ${i.product.name} (${i.variant.size})`);
      }
      const last = await tx.order.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
      return tx.order.create({
        data: {
          ...data, ...addr, number: (last?.number ?? 1000) + 1,
          subtotal: q.subtotal, shipping: q.shipping, discount: q.discount, total: q.total, couponCode: q.coupon?.code,
          items: {
            create: q.items.map((i) => ({
              productId: i.product.id, variantId: i.variant.id, name: i.product.name, size: i.variant.size, price: i.product.price, quantity: i.quantity,
            })),
          },
        },
      });
    });
    const payment = await createPayment(order);
    return { ok: true, redirectUrl: payment.redirectUrl };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao criar pedido" };
  }
}
