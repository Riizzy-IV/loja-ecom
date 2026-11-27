/**
 * CONFIGURAÇÃO DO NICHO
 * Troque aqui nome, cores, textos e regras da loja. O resto do código lê daqui.
 */
export const store = {
  name: "Minha Loja",
  tagline: "Produtos selecionados com entrega para todo o Brasil",
  locale: "pt-BR",
  currency: "BRL",
  contact: { email: "contato@minhaloja.com", whatsapp: "5511999999999", instagram: "minhaloja" },

  // Cores (CSS vars usadas no tema)
  theme: { primary: "#111827", accent: "#f59e0b", background: "#ffffff", radius: "0.75rem" },

  hero: {
    title: "Novidades da semana",
    subtitle: "Confira os lançamentos e as ofertas por tempo limitado.",
    cta: "Ver produtos",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600",
  },

  // Frete simples: valor fixo e frete grátis acima de X (em centavos)
  shipping: { flatRate: 1990, freeAbove: 29900 },

  // Formas de pagamento exibidas no checkout (integração real em lib/payment.ts)
  paymentMethods: [
    { id: "pix", label: "PIX (5% de desconto)", discountPercent: 5 },
    { id: "card", label: "Cartão de crédito", discountPercent: 0 },
    { id: "boleto", label: "Boleto", discountPercent: 0 },
  ],

  // Campos extras por produto, para adaptar ao nicho (ex.: "Tamanho", "Voltagem", "Sabor")
  productAttributes: ["Marca", "Cor", "Tamanho"],
} as const;

export type PaymentMethodId = (typeof store.paymentMethods)[number]["id"];
