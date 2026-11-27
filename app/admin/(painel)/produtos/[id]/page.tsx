import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProductForm } from "@/components/product-form";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id: (await params).id }, include: { variants: { orderBy: { order: "asc" } } } }),
    db.category.findMany({ orderBy: [{ parentId: "asc" }, { order: "asc" }], include: { parent: true } }),
  ]);
  if (!product) notFound();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-black">Editar: {product.name}</h1>
      <ProductForm product={product} categories={categories} />
    </div>
  );
}
