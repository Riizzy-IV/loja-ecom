import { db } from "@/lib/db";
import { ProductForm } from "@/components/product-form";

export default async function NewProduct() {
  const categories = await db.category.findMany({ orderBy: [{ parentId: "asc" }, { order: "asc" }], include: { parent: true } });
  return (
    <div>
      <h1 className="mb-6 text-2xl font-black">Novo produto</h1>
      <ProductForm categories={categories} />
    </div>
  );
}
