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
  const [delivery, setDelivery] = useState<"shipping" | "pickup">("shipping");
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [totals, setTotals] = useState<Totals | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [addr, setAddr] = useState({ street: "", district: "", city: "", state: "" });

  const lines = items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }));
  const linesKey = JSON.stringify(lines);

  useEffect(() => {
    if (!lines.length) return;
    previewTotals(lines, appliedCoupon, payment, delivery).then(setTotals);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linesKey, appliedCoupon, payment, delivery]);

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
      const res = await createOrder(lines, { ...form, paymentMethod: payment, coupon: appliedCoupon, delivery });
      if (!res.ok) return setError(res.error);
      clear();
      router.push(res.redirectUrl);
    });
  }

  if (!items.length) return <div className="container-x py-20 text-center">Seu carrinho está vazio.</div>;

  return (
    <form action={submit} className="container-x grid gap-10 py-10 md:grid-cols-[1fr_400px]">
      <div className="space-y-10">
        <h1 className="text-3xl font-black uppercase">Finalizar compra</h1>
        <Step n={1} title="Seus dados">
          <div className="grid gap-4 sm:grid-cols-2">
            <F name="customerName" label="Nome completo" className="sm:col-span-2" />
            <F name="customerEmail" label="E-mail" type="email" />
            <F name="customerPhone" label="WhatsApp" />
            <F name="document" label="CPF" />
          </div>
        </Step>

        <Step n={2} title="Entrega">
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <Choice checked={delivery === "shipping"} onClick={() => setDelivery("shipping")}
              title="Receber em casa" text={`Grátis acima de ${money(store.shipping.freeAbove)}`} />
            {store.pickup.enabled && (
              <Choice checked={delivery === "pickup"} onClick={() => setDelivery("pickup")} title={store.pickup.label} text="Grátis · Avisamos quando estiver pronto" />
            )}
          </div>
          {delivery === "pickup" ? (
            <p className="bg-gray-100 p-4 text-sm">📍 {store.pickup.address}</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-6">
              <F name="zip" label="CEP" className="sm:col-span-2" onBlur={(e) => lookupZip(e.target.value)} />
              <F name="street" label="Rua" className="sm:col-span-4" value={addr.street} onChange={(v) => setAddr({ ...addr, street: v })} />
              <F name="numberAddr" label="Número" className="sm:col-span-2" />
              <F name="complement" label="Complemento" className="sm:col-span-4" required={false} />
              <F name="district" label="Bairro" className="sm:col-span-2" value={addr.district} onChange={(v) => setAddr({ ...addr, district: v })} />
              <F name="city" label="Cidade" className="sm:col-span-3" value={addr.city} onChange={(v) => setAddr({ ...addr, city: v })} />
              <F name="state" label="UF" className="sm:col-span-1" value={addr.state} onChange={(v) => setAddr({ ...addr, state: v })} />
            </div>
          )}
        </Step>

        <Step n={3} title="Pagamento">
          <div className="grid gap-3">
            {store.paymentMethods.map((m) => (
              <Choice key={m.id} checked={payment === m.id} onClick={() => setPayment(m.id)} title={m.label} />
            ))}
          </div>
        </Step>
      </div>

      <aside className="h-fit space-y-3 bg-gray-50 p-6 md:sticky md:top-32">
        <h2 className="font-black uppercase">Resumo do pedido</h2>
        {items.map((i) => (
          <div key={i.variantId} className="flex gap-3 text-sm">
            {i.image && <img src={i.image} alt="" className="h-16 w-12 object-cover" />}
            <div className="flex-1"><p>{i.name}</p><p className="text-xs text-gray-500">Tam. {i.size} · Qtd. {i.quantity}</p></div>
            <span>{money(i.price * i.quantity)}</span>
          </div>
        ))}
        <div className="flex gap-2 border-t pt-3">
          <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Cupom de desconto" className="input uppercase" />
          <button type="button" className="btn-outline" onClick={() => setAppliedCoupon(coupon)}>Aplicar</button>
        </div>
        {appliedCoupon && totals && !totals.couponValid && <p className="text-xs text-red-600">Cupom inválido.</p>}
        {totals && (
          <div className="space-y-1 border-t pt-3 text-sm">
            <Row l="Subtotal" v={money(totals.subtotal)} />
            <Row l="Frete" v={totals.shipping ? money(totals.shipping) : "Grátis"} />
            {totals.discount > 0 && <Row l="Descontos" v={`- ${money(totals.discount)}`} />}
            <div className="flex justify-between pt-2 text-xl font-black"><span>Total</span><span>{money(totals.total)}</span></div>
          </div>
        )}
        {error && <p className="bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={pending} className="btn w-full !py-4 uppercase tracking-wider">{pending ? "Processando..." : "Confirmar pedido"}</button>
        <p className="text-center text-xs text-gray-400">🔒 Compra 100% segura</p>
      </aside>
    </form>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-3 text-lg font-bold uppercase">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-black text-sm text-white">{n}</span>{title}
      </h2>
      {children}
    </section>
  );
}

function Choice({ checked, onClick, title, text }: { checked: boolean; onClick: () => void; title: string; text?: string }) {
  return (
    <label className={`flex cursor-pointer items-start gap-3 border p-4 text-sm ${checked ? "border-black" : "border-gray-300"}`}>
      <input type="radio" checked={checked} onChange={onClick} className="mt-1" />
      <span><b>{title}</b>{text && <span className="block text-xs text-gray-500">{text}</span>}</span>
    </label>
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
