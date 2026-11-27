import { store } from "@/store.config";
export const money = (cents: number) =>
  (cents / 100).toLocaleString(store.locale, { style: "currency", currency: store.currency });
export const parseImages = (s: string): string[] => { try { return JSON.parse(s); } catch { return []; } };
export const parseAttrs = (s: string): Record<string, string> => { try { return JSON.parse(s); } catch { return {}; } };
export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const toCents = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? "").replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
};
export const STATUS: Record<string, string> = {
  pending: "Aguardando pagamento", paid: "Pago", shipped: "Enviado", delivered: "Entregue", canceled: "Cancelado",
};

/** "3x de R$ 50,00 sem juros", respeitando a parcela mínima */
export function installments(cents: number) {
  const { max, minInstallment } = store.installments;
  const n = Math.max(1, Math.min(max, Math.floor(cents / minInstallment)));
  return { n, value: Math.ceil(cents / n), label: `${n}x de ${money(Math.ceil(cents / n))} sem juros` };
}
export const pixPrice = (cents: number) => {
  const pix = store.paymentMethods.find((m) => m.id === "pix");
  return pix ? Math.round(cents * (1 - pix.discountPercent / 100)) : cents;
};
export const discountPct = (price: number, compare?: number | null) =>
  compare && compare > price ? Math.round((1 - price / compare) * 100) : 0;
