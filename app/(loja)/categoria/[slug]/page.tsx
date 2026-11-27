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
  searchParams: Promise<{ ordem?: string; estoque?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await db.category.findUnique({ where: { slug } });
  if (!category) notFound();

  const products = await db.product.findMany({
    where: { active: true, categoryId: category.id, ...(sp.estoque ? { stock: { gt: 0 } } : {}) },
    orderBy: SORTS[sp.ordem ?? ""] ?? SORTS.recentes,
  });

  return (
    <div className="container-x py-10">
      <nav className="text-sm text-gray-500"><Link href="/">Início</Link> / {category.name}</nav>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">{category.name}</h1>
          <p className="text-sm text-gray-500">{products.length} produtos</p>
        </div>
        <form className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="estoque" value="1" defaultChecked={!!sp.estoque} /> Em estoque
          </label>
          <select name="ordem" defaultValue={sp.ordem ?? "recentes"} className="input w-44">
            <option value="recentes">Mais recentes</option>
            <option value="menor-preco">Menor preço</option>
            <option value="maior-preco">Maior preço</option>
            <option value="nome">Nome</option>
          </select>
          <button className="btn-outline">Filtrar</button>
        </form>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-6 md:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      {!products.length && <p className="mt-10 text-gray-500">Nenhum produto nesta categoria.</p>}
    </div>
  );
}
