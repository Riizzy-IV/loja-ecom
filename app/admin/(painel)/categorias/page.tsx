import { db } from "@/lib/db";
import { saveCategory, deleteCategory } from "../../actions";

export default async function Categories() {
  const categories = await db.category.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-black">Categorias</h1>
      <form action={saveCategory} className="card grid gap-3 sm:grid-cols-[1fr_1fr_80px_auto]">
        <input name="name" required placeholder="Nome" className="input" />
        <input name="slug" placeholder="slug (opcional)" className="input" />
        <input name="order" type="number" placeholder="Ordem" className="input" />
        <button className="btn">Adicionar</button>
      </form>
      <div className="card divide-y !p-0">
        {categories.map((c) => (
          <div key={c.id} className="flex items-center gap-3 p-3">
            <form action={saveCategory} className="flex flex-1 gap-2">
              <input type="hidden" name="id" value={c.id} />
              <input name="name" defaultValue={c.name} className="input" />
              <input name="slug" defaultValue={c.slug} className="input" />
              <input name="order" type="number" defaultValue={c.order} className="input w-20" />
              <button className="btn-outline">Salvar</button>
            </form>
            <span className="w-20 text-xs text-gray-500">{c._count.products} produtos</span>
            <form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><button className="text-sm text-red-600">Excluir</button></form>
          </div>
        ))}
      </div>
    </div>
  );
}
