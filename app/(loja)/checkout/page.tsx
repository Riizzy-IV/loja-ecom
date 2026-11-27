"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/cart";
import { money } from "@/lib/format";
import { store } from "@/store.config";
import { createOrder, previewTotals } from "../actions";

type Totals = Awaited<ReturnType<typeof previewTotals>>;

export default function Checkout() {
  const { items, clear } = useCart();
  const router = useRouter();
  const [payment, setPayment] = useState<string>(store.paymentMethods[0].id);
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [totals, setTotals] = useState<Totals | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [addr, setAddr] = useState({ street: "", district: "", city: "", state: "" });

  const lines = items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
  const linesKey = JSON.stringify(lines);

  useEffect(() => {
    if (!lines.length) return;
    previewTotals(lines, appliedCoupon, payment).then(setTotals);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linesKey, appliedCoupon, payment]);

  async function lookupZip(zip: string) {
    const z = zip.replace(/\D/g, "");
    if (z.length !== 8) return;
    try {
      const r = await fetch(`https://viacep.com.br/ws/${z}/json/`).then((r) => r.json());
      if (!r.erro) setAddr({ street: r.logradouro, district: r.bairro, city: r.localidade, state: r.uf });
    } catch {}
  }

  function submit(fd: FormData) {
    setError("");
    const form = Object.fromEntries(fd.entries()) as Record<string, string>;
    start(async () => {
      const res = await createOrder(lines, { ...form, paymentMethod: payment, coupon: appliedCoupon });
      if (!res.ok) return setError(res.error);
      clear();
      router.push(res.redirectUrl);
    });
  }

  if (!items.length) return <div className="container-x py-20 text-center">Carrinho vazio.</div>;

  return (
    <form action={submit} className="container-x grid gap-10 py-10 md:grid-cols-[1fr_380px]">
      <div className="space-y-8">
        <section>
          <h2 className="mb-4 text-xl font-bold">Seus dados</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <F name="customerName" label="Nome completo" className="sm:col-span-2" />
            <F name="customerEmail" label="E-mail" type="email" />
            <F name="customerPhone" label="Telefone / WhatsApp" />
            <F name="document" label="CPF" />
          </div>
        </section>
        <section>
          <h2 className="mb-4 text-xl font-bold">Entrega</h2>
          <div className="grid gap-4 sm:grid-cols-6">
            <F name="zip" label="CEP" className="sm:col-span-2" onBlur={(e) => lookupZip(e.target.value)} />
            <F name="street" label="Rua" className="sm:col-span-4" value={addr.street} onChange={(v) => setAddr({ ...addr, street: v })} />
            <F name="numberAddr" label="Número" className="sm:col-span-2" />
            <F name="complement" label="Complemento" className="sm:col-span-4" required={false} />
            <F name="district" label="Bairro" className="sm:col-span-2" value={addr.district} onChange={(v) => setAddr({ ...addr, district: v })} />
            <F name="city" label="Cidade" className="sm:col-span-3" value={addr.city} onChange={(v) => setAddr({ ...addr, city: v })} />
            <F name="state" label="UF" className="sm:col-span-1" value={addr.state} onChange={(v) => setAddr({ ...addr, state: v })} />
          </div>
        </section>
        <section>
          <h2 className="mb-4 text-xl font-bold">Pagamento</h2>
          <div className="grid gap-3">
            {store.paymentMethods.map((m) => (
              <label key={m.id} className={`card flex cursor-pointer items-center gap-3 !p-4 ${payment === m.id ? "border-[var(--primary)]" : ""}`}>
                <input type="radio" checked={payment === m.id} onChange={() => setPayment(m.id)} /> {m.label}
              </label>
            ))}
          </div>
        </section>
      </div>

      <aside className="card h-fit space-y-3 md:sticky md:top-24">
        <h2 className="text-lg font-bold">Resumo</h2>
        {items.map((i) => (
          <div key={i.productId} className="flex justify-between text-sm">
            <span>{i.quantity}× {i.name}</span><span>{money(i.price * i.quantity)}</span>
          </div>
        ))}
        <div className="flex gap-2 border-t pt-3">
          <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Cupom" className="input" />
          <button type="button" className="btn-outline" onClick={() => setAppliedCoupon(coupon)}>Aplicar</button>
        </div>
        {appliedCoupon && totals && !totals.couponValid && <p className="text-xs text-red-600">Cupom inválido.</p>}
        {totals && (
          <div className="space-y-1 border-t pt-3 text-sm">
            <Row l="Subtotal" v={money(totals.subtotal)} />
            <Row l="Frete" v={totals.shipping ? money(totals.shipping) : "Grátis"} />
            {totals.discount > 0 && <Row l="Descontos" v={`- ${money(totals.discount)}`} />}
            <div className="flex justify-between pt-2 text-lg font-bold"><span>Total</span><span>{money(totals.total)}</span></div>
          </div>
        )}
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={pending} className="btn w-full">{pending ? "Processando..." : "Confirmar pedido"}</button>
      </aside>
    </form>
  );
}

function Row({ l, v }: { l: string; v: string }) {
  return <div className="flex justify-between"><span className="text-gray-500">{l}</span><span>{v}</span></div>;
}

function F({ name, label, className = "", type = "text", required = true, value, onChange, onBlur }: {
  name: string; label: string; className?: string; type?: string; required?: boolean;
  value?: string; onChange?: (v: string) => void; onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
}) {
  const controlled = value !== undefined ? { value, onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange?.(e.target.value) } : {};
  return (
    <div className={className}>
      <label className="label">{label}</label>
      <input name={name} type={type} required={required} onBlur={onBlur} className="input" {...controlled} />
    </div>
  );
}
