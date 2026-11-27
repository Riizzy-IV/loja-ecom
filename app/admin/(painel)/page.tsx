import Link from "next/link";
import { db } from "@/lib/db";
import { money, STATUS } from "@/lib/format";

export default async function Dashboard() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [paid, pendingCount, productCount, lowStock, recent, top] = await Promise.all([
    db.order.aggregate({ where: { status: { in: ["paid", "shipped", "delivered"] }, createdAt: { gte: since } }, _sum: { total: true }, _count: true }),
    db.order.count({ where: { status: "pending" } }),
    db.product.count({ where: { active: true } }),
    db.variant.findMany({ where: { product: { active: true }, stock: { lte: 2 } }, include: { product: true }, orderBy: { stock: "asc" }, take: 10 }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    db.orderItem.groupBy({ by: ["name"], _sum: { quantity: true }, orderBy: { _sum: { quantity: "desc" } }, take: 5 }),
  ]);
  const revenue = paid._sum.total ?? 0;
  const avg = paid._count ? Math.round(revenue / paid._count) : 0;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-black">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Faturamento (30 dias)" value={money(revenue)} />
        <Stat label="Pedidos pagos (30 dias)" value={String(paid._count)} />
        <Stat label="Ticket médio" value={money(avg)} />
        <Stat label="Aguardando pagamento" value={String(pendingCount)} />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <h2 className="mb-3 font-bold">Últimos pedidos</h2>
          <table className="w-full text-sm">
            <tbody className="divide-y">
              {recent.map((o) => (
                <tr key={o.id}>
                  <td className="py-2"><Link href={`/admin/pedidos/${o.id}`} className="font-medium underline">#{o.number}</Link></td>
                  <td>{o.customerName}</td><td>{STATUS[o.status]}</td>
                  <td className="text-right font-semibold">{money(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!recent.length && <p className="text-sm text-gray-500">Nenhum pedido ainda.</p>}
        </div>
        <div className="space-y-6">
          <div className="card">
            <h2 className="mb-3 font-bold">Mais vendidos</h2>
            {top.map((t) => <p key={t.name} className="flex justify-between text-sm"><span>{t.name}</span><b>{t._sum.quantity}</b></p>)}
            {!top.length && <p className="text-sm text-gray-500">Sem vendas.</p>}
          </div>
          <div className="card">
            <h2 className="mb-3 font-bold">Estoque baixo <span className="text-xs text-gray-400">({productCount} ativos)</span></h2>
            {lowStock.map((p) => (
              <Link key={p.id} href={`/admin/produtos/${p.productId}`} className="flex justify-between text-sm">
                <span>{p.product.name} · {p.size}</span><b className={p.stock === 0 ? "text-red-600" : "text-amber-600"}>{p.stock}</b>
              </Link>
            ))}
            {!lowStock.length && <p className="text-sm text-gray-500">Tudo certo.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="card"><p className="text-xs uppercase text-gray-500">{label}</p><p className="mt-2 text-2xl font-black">{value}</p></div>;
}
