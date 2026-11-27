import { NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * Webhook do gateway de pagamento.
 * Adapte ao formato do seu provedor e VALIDE A ASSINATURA antes de confiar no payload.
 * Exemplo esperado aqui: { orderId: string, status: "paid" | "canceled" }
 */
export async function POST(req: Request) {
  const secret = req.headers.get("x-webhook-secret");
  if (!process.env.PAYMENT_WEBHOOK_SECRET || secret !== process.env.PAYMENT_WEBHOOK_SECRET)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { orderId, status } = await req.json();
  if (!["paid", "canceled"].includes(status)) return NextResponse.json({ error: "status inválido" }, { status: 400 });
  await db.order.update({ where: { id: orderId }, data: { status } });
  return NextResponse.json({ ok: true });
}
