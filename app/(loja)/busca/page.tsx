import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";

export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const products = await db.product.findMany({
    where: { active: true, ...(q ? { OR: [{ name: { contains: q } }, { description: { contains: q } }, { brand: { contains: q } }] } : {}) },
    include: { variants: { orderBy: { order: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-black uppercase">{q ? `Resultados para "${q}"` : "Todos os produtos"}</h1>
      <form className="mt-4 max-w-md"><input name="q" defaultValue={q} placeholder="Buscar..." className="input" /></form>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
      {!products.length && <p className="mt-10 text-gray-500">Nada encontrado.</p>}
    </div>
  );
}
