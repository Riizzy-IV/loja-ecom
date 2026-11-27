"use client";
import { useState } from "react";
import type { Category, Product, Variant } from "@prisma/client";
import { parseAttrs, parseImages } from "@/lib/format";
import { store } from "@/store.config";
import { saveProduct, deleteProduct } from "@/app/admin/actions";

const reais = (c?: number | null) => (c == null ? "" : (c / 100).toFixed(2).replace(".", ","));
type Cat = Category & { parent: Category | null };

export function ProductForm({ product, categories }: { product?: Product & { variants: Variant[] }; categories: Cat[] }) {
  const attrs = parseAttrs(product?.attributes ?? "{}");
  const initial = product?.variants.length ? product.variants : Object.values(store.sizeGrids)[0].map((size) => ({ size, stock: 0 }));
  const [rows, setRows] = useState(initial.map((v) => ({ size: v.size, stock: v.stock })));
  const [newSize, setNewSize] = useState("");
  const total = rows.reduce((s, r) => s + (Number(r.stock) || 0), 0);

  const applyGrid = (sizes: string[]) =>
    setRows(sizes.map((size) => ({ size, stock: rows.find((r) => r.size === size)?.stock ?? 0 })));

  return (
    <div className="max-w-3xl">
      <form action={saveProduct} className="space-y-6">
        <input type="hidden" name="id" defaultValue={product?.id} />
        <input type="hidden" name="sizes" value={rows.map((r) => r.size).join(",")} />

        <div className="card grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Nome</label><input name="name" required defaultValue={product?.name} className="input" /></div>
          <div><label className="label">Marca</label><input name="brand" defaultValue={product?.brand ?? ""} className="input" /></div>
          <div><label className="label">Referência / SKU</label><input name="sku" defaultValue={product?.sku ?? ""} className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Slug (URL)</label><input name="slug" defaultValue={product?.slug} placeholder="gerado automaticamente" className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Descrição</label><textarea name="description" rows={5} defaultValue={product?.description} className="input" /></div>
        </div>

        <div className="card grid gap-4 sm:grid-cols-3">
          <div><label className="label">Preço (R$)</label><input name="price" required defaultValue={reais(product?.price)} placeholder="149,99" className="input" /></div>
          <div><label className="label">Preço &quot;de&quot; (R$)</label><input name="comparePrice" defaultValue={reais(product?.comparePrice)} className="input" /></div>
          <div><label className="label">Categoria</label>
            <select name="categoryId" defaultValue={product?.categoryId ?? ""} className="input">
              <option value="">Sem categoria</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.parent ? `${c.parent.name} › ${c.name}` : c.name}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={product?.active ?? true} /> Ativo na loja</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={product?.featured} /> Destaque na home</label>
        </div>

        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold">Tamanhos e estoque <span className="font-normal text-gray-400">({total} peças)</span></p>
            <div className="flex flex-wrap gap-1">
              {Object.entries(store.sizeGrids).map(([label, sizes]) => (
                <button key={label} type="button" onClick={() => applyGrid(sizes)} className="btn-outline !px-2 !py-1 text-xs">{label}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {rows.map((r, i) => (
              <div key={r.size} className="border p-2 text-center">
                <p className="text-sm font-bold">{r.size}</p>
                <input name={`stock_${r.size}`} type="number" min={0} value={r.stock}
                  onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, stock: Number(e.target.value) } : x)))}
                  className="input mt-1 text-center" />
                <button type="button" onClick={() => setRows(rows.filter((_, j) => j !== i))} className="mt-1 text-xs text-red-600">remover</button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={newSize} onChange={(e) => setNewSize(e.target.value.toUpperCase())} placeholder="Novo tamanho" className="input w-40" />
            <button type="button" className="btn-outline" onClick={() => {
              if (newSize && !rows.some((r) => r.size === newSize)) setRows([...rows, { size: newSize, stock: 0 }]);
              setNewSize("");
            }}>Adicionar</button>
          </div>
        </div>

        <div className="card">
          <label className="label">Imagens (uma URL por linha; a 2ª aparece ao passar o mouse)</label>
          <textarea name="images" rows={4} defaultValue={parseImages(product?.images ?? "[]").join("\n")} className="input font-mono text-xs" />
        </div>

        <div className="card grid gap-4 sm:grid-cols-3">
          {store.productAttributes.map((a) => (
            <div key={a}><label className="label">{a}</label><input name={`attr_${a}`} defaultValue={attrs[a] ?? ""} className="input" /></div>
          ))}
        </div>
        <button className="btn">Salvar produto</button>
      </form>
      {product && (
        <form action={deleteProduct} className="mt-6"
          onSubmit={(e) => { if (!confirm("Excluir este produto?")) e.preventDefault(); }}>
          <input type="hidden" name="id" value={product.id} />
          <button className="text-sm text-red-600">Excluir produto</button>
        </form>
      )}
    </div>
  );
}
