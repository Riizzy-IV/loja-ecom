import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const u = (id: string) => `https://images.unsplash.com/${id}?w=900`;

const LETTERS = ["P", "M", "G", "GG", "XG"];
const NUMBERS = ["38", "40", "42", "44", "46", "48"];
const SHOES = ["38", "39", "40", "41", "42", "43"];

// [nome da categoria, slug, imagem, subcategorias]
const CATS: [string, string, string, string[]][] = [
  ["T-Shirts", "t-shirts", "photo-1521572163474-6864f9cf17ab", ["Básicas", "Estampadas"]],
  ["Polos", "polos", "photo-1586790170083-2f9ceadc732d", []],
  ["Calças", "calcas", "photo-1542272604-787c3835535d", ["Jeans", "Moletom"]],
  ["Bermudas", "bermudas", "photo-1591195853828-11db59a44f6b", ["Jeans", "Tactel"]],
  ["Casacos", "casacos", "photo-1551028719-00167b16eac5", ["Jaquetas", "Moletom", "Suéter"]],
  ["Conjuntos", "conjuntos", "photo-1515886657613-9f3515b0c78f", []],
  ["Tênis", "tenis", "photo-1542291026-7eec264c27ff", []],
  ["Acessórios", "acessorios", "photo-1523170335258-f5ed11844a49", ["Bonés", "Óculos", "Relógios", "Cintos"]],
  ["Queima de Estoque", "queima-de-estoque", "photo-1441984904996-e0b6ba687e04", []],
];

// [nome, categoria, imagens, preço, preço de, tamanhos, destaque]
const PRODUCTS: [string, string, string[], number, number | null, string[], boolean][] = [
  ["T-Shirt Básica Algodão Premium Preta", "t-shirts", ["photo-1521572163474-6864f9cf17ab", "photo-1583743814966-8936f5b7be1a"], 14999, 20000, LETTERS, true],
  ["T-Shirt Básica Algodão Premium Branca", "t-shirts", ["photo-1581655353564-df123a1eb820", "photo-1622445275463-afa2ab738c34"], 14999, 20000, LETTERS, true],
  ["T-Shirt Estampada Oversized", "t-shirts", ["photo-1576566588028-4147f3842f27"], 17999, 25000, LETTERS, true],
  ["Polo Piquet Slim Marinho", "polos", ["photo-1586790170083-2f9ceadc732d"], 19999, 27999, LETTERS, true],
  ["Calça Jeans Slim Azul Escuro", "calcas", ["photo-1542272604-787c3835535d", "photo-1604176354204-9268737828e4"], 18999, 25000, NUMBERS, true],
  ["Calça Moletom Jogger Cinza", "calcas", ["photo-1552902865-b72c031ac5ea"], 16999, null, LETTERS, false],
  ["Bermuda Jeans Destroyed", "bermudas", ["photo-1591195853828-11db59a44f6b"], 13999, 18999, NUMBERS, false],
  ["Bermuda Tactel Preta", "bermudas", ["photo-1565084888279-aca607ecce0c"], 8999, 11999, LETTERS, false],
  ["Moletom Canguru Off-White", "casacos", ["photo-1556821840-3a63f95609a7", "photo-1620799140408-edc6dcb6d633"], 24999, 35000, LETTERS, true],
  ["Jaqueta Corta-Vento Preta", "casacos", ["photo-1551028719-00167b16eac5"], 29999, 39999, LETTERS, true],
  ["Suéter Tricô Gola Redonda", "casacos", ["photo-1434389677669-e08b4cac3105"], 27999, 35000, LETTERS, false],
  ["Conjunto Moletom Cinza Mescla", "conjuntos", ["photo-1515886657613-9f3515b0c78f"], 39999, 49999, LETTERS, true],
  ["Tênis Casual Branco", "tenis", ["photo-1542291026-7eec264c27ff", "photo-1600185365483-26d7a4cc7519"], 34999, 44999, SHOES, true],
  ["Boné Aba Curva Preto", "acessorios", ["photo-1588850561407-ed78c282e89b"], 7999, 9999, ["U"], false],
  ["Óculos de Sol Aviador", "acessorios", ["photo-1511499767150-a48a237f0083"], 12999, 17999, ["U"], false],
  ["T-Shirt Listrada (última peça)", "queima-de-estoque", ["photo-1503341504253-dff4815485f1"], 7999, 15999, ["M"], false],
];

async function main() {
  const bySlug: Record<string, string> = {};
  for (const [i, [name, slug, img, subs]] of CATS.entries()) {
    const c = await db.category.upsert({ where: { slug }, update: {}, create: { name, slug, image: u(img), order: i } });
    bySlug[slug] = c.id;
    for (const [j, sub] of subs.entries()) {
      const s = `${slug}-${sub.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "-")}`;
      await db.category.upsert({ where: { slug: s }, update: {}, create: { name: sub, slug: s, order: j, parentId: c.id, showOnHome: false } });
    }
  }
  for (const [name, cat, imgs, price, compare, sizes, featured] of PRODUCTS) {
    const slug = name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    await db.product.upsert({
      where: { slug }, update: {},
      create: {
        name, slug, price, comparePrice: compare ?? undefined, featured, brand: "Piolho",
        images: JSON.stringify(imgs.map(u)),
        description: "Peça de alta qualidade com acabamento premium.\nEdite esta descrição no painel administrativo.",
        attributes: JSON.stringify({ "Composição": "100% algodão", "Modelagem": "Regular" }),
        categoryId: bySlug[cat],
        variants: { create: sizes.map((size, order) => ({ size, order, stock: size === "XG" ? 0 : 3 + ((order * 7) % 9) })) },
      },
    });
  }
  await db.coupon.upsert({ where: { code: "PIOLHO10" }, update: {}, create: { code: "PIOLHO10", type: "percent", value: 10 } });
  console.log("Seed concluído.");
}
main().finally(() => db.$disconnect());
