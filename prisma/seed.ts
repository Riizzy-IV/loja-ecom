import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const img = (id: string) => JSON.stringify([`https://images.unsplash.com/${id}?w=800`]);

async function main() {
  const cats = await Promise.all(
    [["Novidades", "novidades"], ["Mais vendidos", "mais-vendidos"], ["Acessórios", "acessorios"]].map(([name, slug], order) =>
      db.category.upsert({ where: { slug }, update: {}, create: { name, slug, order } })
    )
  );
  const products = [
    ["Produto Exemplo 1", "photo-1523275335684-37898b6baf30", 19900, 24900],
    ["Produto Exemplo 2", "photo-1505740420928-5e560c06d30e", 34900, null],
    ["Produto Exemplo 3", "photo-1542291026-7eec264c27ff", 49900, 59900],
    ["Produto Exemplo 4", "photo-1526170375885-4d8ecf77b99f", 12900, null],
    ["Produto Exemplo 5", "photo-1572635196237-14b3f281503f", 8990, 11990],
    ["Produto Exemplo 6", "photo-1560343090-f0409e92791a", 15900, null],
  ] as const;
  for (const [i, [name, photo, price, compare]] of products.entries()) {
    const slug = name.toLowerCase().replace(/\s+/g, "-");
    await db.product.upsert({
      where: { slug }, update: {},
      create: {
        name, slug, price, comparePrice: compare ?? undefined, stock: 20, images: img(photo),
        description: "Descrição do produto. Edite no painel administrativo.",
        attributes: JSON.stringify({ Marca: "Marca X" }),
        featured: i < 4, categoryId: cats[i % cats.length].id,
      },
    });
  }
  await db.coupon.upsert({ where: { code: "BEMVINDO10" }, update: {}, create: { code: "BEMVINDO10", type: "percent", value: 10 } });
  console.log("Seed concluído.");
}
main().finally(() => db.$disconnect());
