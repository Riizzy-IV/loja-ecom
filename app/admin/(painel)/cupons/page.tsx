import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { saveCoupon, toggleCoupon, deleteCoupon } from "../../actions";

export default async function Coupons() {
  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-black">Cupons</h1>
      <form action={saveCoupon} className="card grid gap-3 sm:grid-cols-6">
        <input name="code" required placeholder="CÓDIGO" className="input uppercase sm:col-span-2" />
        <select name="type" className="input"><option value="percent">%</option><option value="fixed">R$</option></select>
        <input name="value" required placeholder="Valor" className="input" />
        <input name="minTotal" placeholder="Mín. R$" className="input" />
        <input name="expiresAt" type="date" className="input" />
        <button className="btn sm:col-span-6 sm:w-fit">Criar cupom</button>
      </form>
      <div className="card divide-y !p-0 text-sm">
        {coupons.map((c) => (
          <div key={c.id} className="flex items-center gap-4 p-3">
            <b className="w-40 font-mono">{c.code}</b>
            <span className="w-24">{c.type === "percent" ? `${c.value}%` : money(c.value)}</span>
            <span className="flex-1 text-gray-500">
              {c.minTotal ? `mín. ${money(c.minTotal)}` : "sem mínimo"}
              {c.expiresAt && ` · expira ${c.expiresAt.toLocaleDateString("pt-BR")}`}
            </span>
            <form action={toggleCoupon}><input type="hidden" name="id" value={c.id} />
              <button className={c.active ? "text-green-700" : "text-gray-400"}>{c.active ? "Ativo" : "Inativo"}</button></form>
            <form action={deleteCoupon}><input type="hidden" name="id" value={c.id} /><button className="text-red-600">Excluir</button></form>
          </div>
        ))}
        {!coupons.length && <p className="p-4 text-gray-500">Nenhum cupom.</p>}
      </div>
    </div>
  );
}
