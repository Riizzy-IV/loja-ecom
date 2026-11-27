import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { money, STATUS } from "@/lib/format";
import { updateOrder } from "../../../actions";

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const o = await db.order.findUnique({ where: { id: (await params).id }, include: { items: true } });
  if (!o) notFound();
  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-black">Pedido #{o.number} <span className="text-base font-normal text-gray-500">{o.createdAt.toLocaleString("pt-BR")}</span></h1>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card text-sm">
          <h2 className="mb-2 font-bold">Cliente</h2>
          <p>{o.customerName}</p><p>{o.customerEmail}</p><p>{o.customerPhone}</p><p>CPF {o.document}</p>
          <a className="mt-2 inline-block text-green-700 underline" href={`https://wa.me/55${o.customerPhone.replace(/\D/g, "")}`} target="_blank">Chamar no WhatsApp</a>
        </div>
        <div className="card text-sm">
          <h2 className="mb-2 font-bold">{o.delivery === "pickup" ? "📍 Retirada na loja" : "Entrega"}</h2>
          <p>{o.street}, {o.numberAddr} {o.complement}</p><p>{o.district}</p><p>{o.city}/{o.state} · CEP {o.zip}</p>
        </div>
      </div>
      <div className="card text-sm">
        <h2 className="mb-2 font-bold">Itens</h2>
        {o.items.map((i) => <p key={i.id} className="flex justify-between"><span>{i.quantity}× {i.name} <b>(Tam. {i.size})</b></span><span>{money(i.price * i.quantity)}</span></p>)}
        <div className="mt-3 space-y-1 border-t pt-3">
          <p className="flex justify-between"><span>Subtotal</span><span>{money(o.subtotal)}</span></p>
          <p className="flex justify-between"><span>Frete</span><span>{money(o.shipping)}</span></p>
          <p className="flex justify-between"><span>Desconto {o.couponCode && `(${o.couponCode})`}</span><span>- {money(o.discount)}</span></p>
          <p className="flex justify-between text-base font-bold"><span>Total · {o.paymentMethod.toUpperCase()}</span><span>{money(o.total)}</span></p>
        </div>
      </div>
      <form action={updateOrder} className="card grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="id" value={o.id} />
        <div><label className="label">Status</label>
          <select name="status" defaultValue={o.status} className="input">
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div><label className="label">Código de rastreio</label><input name="trackingCode" defaultValue={o.trackingCode ?? ""} className="input" /></div>
        <div className="sm:col-span-2"><label className="label">Observações internas</label><textarea name="notes" rows={3} defaultValue={o.notes ?? ""} className="input" /></div>
        <p className="text-xs text-gray-500 sm:col-span-2">Ao cancelar, o estoque dos itens é devolvido automaticamente.</p>
        <button className="btn w-fit">Atualizar pedido</button>
      </form>
    </div>
  );
}
