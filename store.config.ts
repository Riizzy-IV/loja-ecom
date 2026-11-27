/**
 * CONFIGURAÇÃO DA LOJA: Piolho Imports
 * Nome, cores, textos, frete, grades de tamanho e pagamento. O resto do código lê daqui.
 */
export const store = {
  name: "Piolho Imports",
  tagline: "Moda masculina importada com entrega para todo o Brasil",
  locale: "pt-BR",
  currency: "BRL",
  contact: {
    email: "contato@piolhoimports.com.br",
    whatsapp: "5511999999999",
    instagram: "piolhoimports",
    city: "São Paulo - SP",
  },

  theme: { primary: "#0a0a0a", accent: "#e11d48", background: "#ffffff", radius: "0.25rem" },

  announcements: ["Frete grátis acima de R$ 499,99", "5% OFF no PIX", "Até 3x sem juros", "Retire grátis em São Paulo"],

  heroSlides: [
    { title: "Coleção Outono/Inverno", subtitle: "Moletons, jaquetas e suéteres", cta: "Comprar agora", href: "/categoria/casacos",
      image: "https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?w=1800" },
    { title: "T-Shirts do momento", subtitle: "Algodão premium, caimento perfeito", cta: "Ver t-shirts", href: "/categoria/t-shirts",
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1800" },
    { title: "Queima de estoque", subtitle: "Até 50% OFF por tempo limitado", cta: "Aproveitar", href: "/categoria/queima-de-estoque",
      image: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1800" },
  ],

  benefits: [
    { icon: "🚚", title: "Frete grátis", text: "Acima de R$ 499,99" },
    { icon: "💳", title: "3x sem juros", text: "No cartão de crédito" },
    { icon: "⚡", title: "5% OFF no PIX", text: "Aprovação na hora" },
    { icon: "🔁", title: "Troca fácil", text: "Primeira troca grátis em 7 dias" },
  ],

  // Valores em centavos
  shipping: { flatRate: 2490, freeAbove: 49999 },
  pickup: { enabled: true, label: "Retirar na loja (São Paulo)", address: "Rua Exemplo, 123 - Centro, São Paulo/SP" },
  installments: { max: 3, minInstallment: 3000 },

  paymentMethods: [
    { id: "pix", label: "PIX (5% de desconto)", discountPercent: 5 },
    { id: "card", label: "Cartão de crédito (até 3x sem juros)", discountPercent: 0 },
  ],

  // Grades de tamanho prontas para o cadastro de produto
  sizeGrids: {
    "Letras (P-XG)": ["P", "M", "G", "GG", "XG"],
    "Numérico (36-54)": ["36", "38", "40", "42", "44", "46", "48", "50", "52", "54"],
    "Tênis (37-44)": ["37", "38", "39", "40", "41", "42", "43", "44"],
    "Tamanho único": ["U"],
  } as Record<string, string[]>,

  productAttributes: ["Composição", "Modelagem", "Cor"],
} as const;

export type PaymentMethodId = (typeof store.paymentMethods)[number]["id"];
