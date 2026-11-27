/**
 * PONTO DE INTEGRAÇÃO DE PAGAMENTO
 * Hoje: modo manual (pedido fica "pending" e o admin marca como pago).
 * Para integrar Mercado Pago / Stripe / Pagar.me / Asaas: crie a cobrança aqui,
 * retorne a URL de pagamento (ou QR do PIX) e trate o webhook em app/api/webhooks/payment/route.ts.
 */
export async function createPayment(order: { id: string; number: number; total: number; paymentMethod: string }) {
  return { redirectUrl: `/pedido/${order.id}`, pixCode: order.paymentMethod === "pix" ? `PIX-DEMO-${order.number}` : null };
}
