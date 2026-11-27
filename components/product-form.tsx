import type { Category, Product } from "@prisma/client";
import { parseAttrs, parseImages } from "@/lib/format";
import { store } from "@/store.config";
import { saveProduct, deleteProduct } from "@/app/admin/actions";

const reais = (c?: number | null) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));

export function ProductForm({ product, categories }: { product?: Product; categories: Category[] }) {
  const attrs = parseAttrs(product?.attributes ?? "{}");
  return (
    <div className="max-w-3xl">
      <form action={saveProduct} className="space-y-6">
        <input type="hidden" name="id" defaultValue={product?.id} />
        <div className="card grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Nome</label><input name="name" required defaultValue={product?.name} className="input" /></div>
          <div><label className="label">Slug (URL)</label><input name="slug" defaultValue={product?.slug} placeholder="gerado automaticamente" className="input" /></div>
          <div><label className="label">SKU</label><input name="sku" defaultValue={product?.sku ?? ""} className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Descrição</label><textarea name="description" rows={6} defaultValue={product?.description} className="input" /></div>
        </div>
        <div className="card grid gap-4 sm:grid-cols-3">
          <div><label className="label">Preço (R$)</label><input name="price" required defaultValue={reais(product?.price)} placeholder="99,90" className="input" /></div>
          <div><label className="label">Preço &quot;de&quot; (R$)</label><input name="comparePrice" defaultValue={reais(product?.comparePrice)} className="input" /></div>
          <div><label className="label">Estoque</label><input name="stock" type="number" defaultValue={product?.stock ?? 0} className="input" /></div>
          <div><label className="label">Categoria</label>
            <select name="categoryId" defaultValue={product?.categoryId ?? ""} className="input">
              <option value="">Sem categoria</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={product?.active ?? true} /> Ativo na loja</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={product?.featured} /> Destaque na home</label>
        </div>
        <div className="card">
          <label className="label">Imagens (uma URL por linha)</label>
          <textarea name="images" rows={4} defaultValue={parseImages(product?.images ?? "[]").join("\n")} className="input font-mono text-xs" />
        </div>
        <div className="card grid gap-4 sm:grid-cols-3">
          <p className="text-sm font-bold sm:col-span-3">Atributos <span className="font-normal text-gray-400">(configure em store.config.ts)</span></p>
          {store.productAttributes.map((a) => (
            <div key={a}><label className="label">{a}</label><input name={`attr_${a}`} defaultValue={attrs[a] ?? ""} className="input" /></div>
          ))}
        </div>
        <button className="btn">Salvar produto</button>
      </form>
      {product && (
        <form action={deleteProduct} className="mt-6">
          <input type="hidden" name="id" value={product.id} />
          <button className="text-sm text-red-600">Excluir produto</button>
        </form>
      )}
    </div>
  );
}
