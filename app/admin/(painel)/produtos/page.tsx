import Link from "next/link";
import { db } from "@/lib/db";
import { money, parseImages } from "@/lib/format";

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q ?? "";
  const products = await db.product.findMany({
    where: q ? { OR: [{ name: { contains: q } }, { sku: { contains: q } }] } : {},
    include: { category: true, variants: { orderBy: { order: "asc" } } }, orderBy: { createdAt: "desc" },
  });
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-black">Produtos</h1>
        <div className="flex gap-2">
          <form><input name="q" defaultValue={q} placeholder="Buscar nome ou SKU" className="input w-64" /></form>
          <Link href="/admin/produtos/novo" className="btn">+ Novo produto</Link>
        </div>
      </div>
      <div className="card overflow-x-auto !p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr><th className="p-3"></th><th>Nome</th><th>Categoria</th><th>Preço</th><th>Estoque por tamanho</th><th>Status</th></tr>
          </thead>
          <tbody className="divide-y">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="p-3">{parseImages(p.images)[0] && <img src={parseImages(p.images)[0]} alt="" className="h-10 w-10 rounded object-cover" />}</td>
                <td><Link href={`/admin/produtos/${p.id}`} className="font-medium underline">{p.name}</Link>{p.featured && <span className="ml-2 text-xs text-amber-600">★</span>}</td>
                <td>{p.category?.name ?? "—"}</td>
                <td>{money(p.price)}</td>
                <td className="text-xs">{p.variants.map((v) => <span key={v.id} className={`mr-2 ${v.stock === 0 ? "text-red-600" : v.stock <= 3 ? "text-amber-600" : ""}`}>{v.size}:<b>{v.stock}</b></span>)}</td>
                <td>{p.active ? "Ativo" : <span className="text-gray-400">Inativo</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
