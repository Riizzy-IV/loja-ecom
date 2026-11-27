import { notFound } from "next/navigation";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";

const SORTS: Record<string, Prisma.ProductOrderByWithRelationInput> = {
  recentes: { createdAt: "desc" },
  "menor-preco": { price: "asc" },
  "maior-preco": { price: "desc" },
  nome: { name: "asc" },
};

export default async function CategoryPage({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ ordem?: string; tamanho?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await db.category.findUnique({
    where: { slug }, include: { parent: true, children: { orderBy: { order: "asc" } } },
  });
  if (!category) notFound();

  // Categoria pai mostra também os produtos das subcategorias
  const catIds = [category.id, ...category.children.map((c) => c.id)];
  const base: Prisma.ProductWhereInput = { active: true, categoryId: { in: catIds } };

  const [products, sizes] = await Promise.all([
    db.product.findMany({
      where: { ...base, ...(sp.tamanho ? { variants: { some: { size: sp.tamanho, stock: { gt: 0 } } } } : {}) },
      include: { variants: { orderBy: { order: "asc" } } },
      orderBy: SORTS[sp.ordem ?? ""] ?? SORTS.recentes,
    }),
    db.variant.findMany({ where: { product: base, stock: { gt: 0 } }, distinct: ["size"], orderBy: { order: "asc" }, select: { size: true } }),
  ]);

  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]);
    return p.toString() ? `?${p}` : "";
  };

  return (
    <div className="container-x py-8">
      <nav className="text-xs uppercase tracking-wide text-gray-500">
        <Link href="/">Início</Link>
        {category.parent && <> / <Link href={`/categoria/${category.parent.slug}`}>{category.parent.name}</Link></>} / <b className="text-black">{category.name}</b>
      </nav>
      <h1 className="mt-3 text-4xl font-black uppercase">{category.name}</h1>

      {category.children.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {category.children.map((c) => (
            <Link key={c.id} href={`/categoria/${c.slug}`} className="border px-4 py-2 text-xs font-bold uppercase hover:border-black">{c.name}</Link>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y py-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-xs font-bold uppercase text-gray-500">Tamanho:</span>
          <Link href={qs({ tamanho: undefined })} className={`border px-3 py-1 ${!sp.tamanho ? "border-black bg-black text-white" : ""}`}>Todos</Link>
          {sizes.map(({ size }) => (
            <Link key={size} href={qs({ tamanho: size })}
              className={`border px-3 py-1 ${sp.tamanho === size ? "border-black bg-black text-white" : "hover:border-black"}`}>{size}</Link>
          ))}
        </div>
        <form className="flex items-center gap-2">
          {sp.tamanho && <input type="hidden" name="tamanho" value={sp.tamanho} />}
          <span className="text-xs text-gray-500">{products.length} produtos</span>
          <select name="ordem" defaultValue={sp.ordem ?? "recentes"} className="input w-44">
            <option value="recentes">Mais recentes</option>
            <option value="menor-preco">Menor preço</option>
            <option value="maior-preco">Maior preço</option>
            <option value="nome">A-Z</option>
          </select>
          <button className="btn-outline">Ordenar</button>
        </form>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      {!products.length && <p className="mt-10 text-gray-500">Nenhum produto encontrado.</p>}
    </div>
  );
}
