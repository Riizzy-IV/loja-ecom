import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { money, STATUS } from "@/lib/format";
import { store } from "@/store.config";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const order = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true } });
  if (!order) notFound();
  const pm = store.paymentMethods.find((m) => m.id === order.paymentMethod);

  return (
    <div className="container-x max-w-2xl py-16">
      <p className="text-sm font-semibold text-green-700">Pedido recebido!</p>
      <h1 className="mt-1 text-3xl font-black">Pedido #{order.number}</h1>
      <p className="mt-2 text-gray-500">Status: <b>{STATUS[order.status] ?? order.status}</b></p>

      {order.status === "pending" && (
        <div className="card mt-6 bg-amber-50">
          <p className="font-semibold">Pagamento: {pm?.label}</p>
          <p className="mt-1 text-sm text-gray-600">
            Modo demonstração: integre seu gateway em <code>lib/payment.ts</code> para exibir aqui o QR Code PIX, boleto ou link do cartão.
          </p>
        </div>
      )}
      {order.trackingCode && <p className="mt-4">Código de rastreio: <b>{order.trackingCode}</b></p>}

      <div className="card mt-6 space-y-2 text-sm">
        {order.items.map((i) => (
          <div key={i.id} className="flex justify-between"><span>{i.quantity}× {i.name}</span><span>{money(i.price * i.quantity)}</span></div>
        ))}
        <div className="border-t pt-2">
          <div className="flex justify-between"><span>Frete</span><span>{order.shipping ? money(order.shipping) : "Grátis"}</span></div>
          {order.discount > 0 && <div className="flex justify-between"><span>Descontos</span><span>- {money(order.discount)}</span></div>}
          <div className="flex justify-between text-lg font-bold"><span>Total</span><span>{money(order.total)}</span></div>
        </div>
      </div>
      <p className="mt-6 text-sm text-gray-500">
        Entrega: {order.street}, {order.numberAddr} {order.complement} · {order.district} · {order.city}/{order.state}
      </p>
      <Link href="/" className="btn mt-8">Voltar para a loja</Link>
    </div>
  );
}
