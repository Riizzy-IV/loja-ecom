"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { quote, type CartLine } from "@/lib/pricing";
import { createPayment } from "@/lib/payment";

export async function previewTotals(lines: CartLine[], coupon?: string, paymentMethod?: string) {
  const q = await quote(lines, coupon, paymentMethod);
  return { subtotal: q.subtotal, shipping: q.shipping, discount: q.discount, total: q.total, couponValid: !!q.coupon };
}

const schema = z.object({
  customerName: z.string().min(3, "Informe seu nome"),
  customerEmail: z.string().email("E-mail inválido"),
  customerPhone: z.string().min(10, "Telefone inválido"),
  document: z.string().regex(/^\d{11}$/, "CPF deve ter 11 dígitos"),
  zip: z.string().regex(/^\d{8}$/, "CEP deve ter 8 dígitos"),
  street: z.string().min(2, "Informe a rua"),
  numberAddr: z.string().min(1, "Informe o número"),
  complement: z.string().optional(),
  district: z.string().min(2, "Informe o bairro"),
  city: z.string().min(2, "Informe a cidade"),
  state: z.string().length(2, "UF com 2 letras"),
  paymentMethod: z.string(),
  coupon: z.string().optional(),
});

export type CheckoutResult = { ok: true; redirectUrl: string } | { ok: false; error: string };

export async function createOrder(lines: CartLine[], form: Record<string, string>): Promise<CheckoutResult> {
  const clean = { ...form, document: (form.document ?? "").replace(/\D/g, ""), zip: (form.zip ?? "").replace(/\D/g, ""), state: (form.state ?? "").toUpperCase() };
  const parsed = schema.safeParse(clean);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { coupon, ...data } = parsed.data;

  const q = await quote(lines, coupon, data.paymentMethod);
  if (!q.items.length) return { ok: false, error: "Carrinho vazio ou produtos indisponíveis." };

  try {
    const order = await db.$transaction(async (tx) => {
      for (const i of q.items) {
        const r = await tx.product.updateMany({ where: { id: i.product.id, stock: { gte: i.quantity } }, data: { stock: { decrement: i.quantity } } });
        if (r.count === 0) throw new Error(`Estoque insuficiente para ${i.product.name}`);
      }
      const last = await tx.order.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
      return tx.order.create({
        data: {
          ...data, number: (last?.number ?? 1000) + 1,
          subtotal: q.subtotal, shipping: q.shipping, discount: q.discount, total: q.total, couponCode: q.coupon?.code,
          items: { create: q.items.map((i) => ({ productId: i.product.id, name: i.product.name, price: i.product.price, quantity: i.quantity })) },
        },
      });
    });
    const payment = await createPayment(order);
    return { ok: true, redirectUrl: payment.redirectUrl };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao criar pedido" };
  }
}
