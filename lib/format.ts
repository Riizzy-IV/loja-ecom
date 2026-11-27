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
