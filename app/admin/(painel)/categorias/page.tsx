import type { Category } from "@prisma/client";
import { db } from "@/lib/db";
import { saveCategory, deleteCategory } from "../../actions";

export default async function Categories() {
  const roots = await db.category.findMany({
    where: { parentId: null }, orderBy: { order: "asc" },
    include: { _count: { select: { products: true } }, children: { orderBy: { order: "asc" }, include: { _count: { select: { products: true } } } } },
  });

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="text-2xl font-black">Categorias</h1>
      <form action={saveCategory} className="card grid gap-3 sm:grid-cols-[1fr_1fr_160px_70px_auto]">
        <input name="name" required placeholder="Nome" className="input" />
        <input name="image" placeholder="URL da imagem (opcional)" className="input" />
        <select name="parentId" className="input">
          <option value="">Categoria principal</option>
          {roots.map((r) => <option key={r.id} value={r.id}>Sub de: {r.name}</option>)}
        </select>
        <input name="order" type="number" placeholder="Ordem" className="input" />
        <button className="btn">Adicionar</button>
      </form>
      <div className="card divide-y !p-0">
        {roots.map((c) => (
          <div key={c.id}>
            <Row c={c} count={c._count.products} roots={roots} />
            {c.children.map((s) => <Row key={s.id} c={s} count={s._count.products} roots={roots} sub />)}
          </div>
        ))}
      </div>
    </div>
  );
}

function Row({ c, count, roots, sub }: { c: Category; count: number; roots: Category[]; sub?: boolean }) {
  return (
    <div className={`flex items-center gap-2 p-3 ${sub ? "bg-gray-50 pl-10" : ""}`}>
      <form action={saveCategory} className="flex flex-1 gap-2">
        <input type="hidden" name="id" value={c.id} />
        <input name="name" defaultValue={c.name} className="input" />
        <input name="image" defaultValue={c.image ?? ""} placeholder="imagem" className="input" />
        <select name="parentId" defaultValue={c.parentId ?? ""} className="input w-40">
          <option value="">Principal</option>
          {roots.filter((r) => r.id !== c.id).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <input name="order" type="number" defaultValue={c.order} className="input w-16" />
        <button className="btn-outline">Salvar</button>
      </form>
      <span className="w-16 text-xs text-gray-500">{count} prod.</span>
      <form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><button className="text-sm text-red-600">Excluir</button></form>
    </div>
  );
}
