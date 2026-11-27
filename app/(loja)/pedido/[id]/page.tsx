import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { money, STATUS } from "@/lib/format";
import { store } from "@/store.config";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const order = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true } });
  if (!order) notFound();
  const pm = store.paymentMethods.find((m) => m.id === order.paymentMethod);
  const wa = `https://wa.me/${store.contact.whatsapp}?text=${encodeURIComponent(`Olá! Fiz o pedido #${order.number}.`)}`;

  return (
    <div className="container-x max-w-2xl py-16">
      <p className="text-sm font-bold uppercase text-green-700">✓ Pedido recebido!</p>
      <h1 className="mt-1 text-4xl font-black uppercase">Pedido #{order.number}</h1>
      <p className="mt-2 text-gray-500">Status: <b>{STATUS[order.status] ?? order.status}</b></p>

      {order.status === "pending" && (
        <div className="mt-6 border border-amber-300 bg-amber-50 p-5">
          <p className="font-bold">Pagamento: {pm?.label}</p>
          <p className="mt-1 text-sm text-gray-600">
            Modo demonstração: integre o gateway em <code>lib/payment.ts</code> para mostrar aqui o QR Code do PIX ou o link do cartão.
          </p>
        </div>
      )}
      {order.trackingCode && <p className="mt-4">Código de rastreio: <b>{order.trackingCode}</b></p>}

      <div className="mt-6 space-y-2 bg-gray-50 p-5 text-sm">
        {order.items.map((i) => (
          <div key={i.id} className="flex justify-between"><span>{i.quantity}× {i.name} <span className="text-gray-500">(Tam. {i.size})</span></span><span>{money(i.price * i.quantity)}</span></div>
        ))}
        <div className="border-t pt-2">
          <div className="flex justify-between"><span>Frete</span><span>{order.shipping ? money(order.shipping) : "Grátis"}</span></div>
          {order.discount > 0 && <div className="flex justify-between"><span>Descontos</span><span>- {money(order.discount)}</span></div>}
          <div className="flex justify-between text-lg font-black"><span>Total</span><span>{money(order.total)}</span></div>
        </div>
      </div>
      <p className="mt-6 text-sm text-gray-500">
        {order.delivery === "pickup"
          ? `Retirada na loja: ${store.pickup.address}`
          : `Entrega: ${order.street}, ${order.numberAddr} ${order.complement ?? ""} · ${order.district} · ${order.city}/${order.state}`}
      </p>
      <div className="mt-8 flex gap-3">
        <a href={wa} target="_blank" className="btn !bg-[#25d366]">Falar no WhatsApp</a>
        <Link href="/" className="btn-outline">Voltar para a loja</Link>
      </div>
    </div>
  );
}
