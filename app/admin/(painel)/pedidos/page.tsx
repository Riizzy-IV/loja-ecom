import Link from "next/link";
import { db } from "@/lib/db";
import { money, STATUS } from "@/lib/format";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { status, q } = await searchParams;
  const orders = await db.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ customerName: { contains: q } }, { customerEmail: { contains: q } }, ...(Number(q) ? [{ number: Number(q) }] : [])] } : {}),
    },
    orderBy: { createdAt: "desc" }, take: 200,
  });
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-black">Pedidos</h1>
        <form className="flex gap-2">
          <input name="q" defaultValue={q} placeholder="Nº, nome ou e-mail" className="input w-56" />
          <select name="status" defaultValue={status ?? ""} className="input w-48">
            <option value="">Todos os status</option>
            {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button className="btn-outline">Filtrar</button>
        </form>
      </div>
      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr><th className="p-3">Pedido</th><th>Data</th><th>Cliente</th><th>Pagamento</th><th>Status</th><th className="p-3 text-right">Total</th></tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="p-3"><Link href={`/admin/pedidos/${o.id}`} className="font-medium underline">#{o.number}</Link></td>
                <td>{o.createdAt.toLocaleDateString("pt-BR")}</td>
                <td>{o.customerName}<br /><span className="text-xs text-gray-400">{o.customerEmail}</span></td>
                <td className="uppercase">{o.paymentMethod}</td>
                <td>{STATUS[o.status]}</td>
                <td className="p-3 text-right font-semibold">{money(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!orders.length && <p className="p-6 text-sm text-gray-500">Nenhum pedido.</p>}
      </div>
    </div>
  );
}
