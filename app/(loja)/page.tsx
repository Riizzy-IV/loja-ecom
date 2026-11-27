import Link from "next/link";
import type { Product } from "@prisma/client";
import { db } from "@/lib/db";
import { store } from "@/store.config";
import { ProductCard } from "@/components/product-card";

export default async function Home() {
  const [featured, latest, categories] = await Promise.all([
    db.product.findMany({ where: { active: true, featured: true }, take: 8, orderBy: { createdAt: "desc" } }),
    db.product.findMany({ where: { active: true }, take: 8, orderBy: { createdAt: "desc" } }),
    db.category.findMany({ orderBy: { order: "asc" } }),
  ]);
  return (
    <>
      <section className="relative h-[60vh] min-h-96 overflow-hidden">
        <img src={store.hero.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/40" />
        <div className="container-x relative flex h-full flex-col justify-center text-white">
          <h1 className="max-w-xl text-5xl font-black">{store.hero.title}</h1>
          <p className="mt-4 max-w-md text-lg opacity-90">{store.hero.subtitle}</p>
          <Link href="/busca" className="btn mt-8 w-fit !bg-white !text-gray-900">{store.hero.cta}</Link>
        </div>
      </section>
      <section className="container-x mt-12 flex flex-wrap gap-3">
        {categories.map((c) => (
          <Link key={c.id} href={`/categoria/${c.slug}`} className="btn-outline !rounded-full">{c.name}</Link>
        ))}
      </section>
      <Grid title="Em destaque" products={featured} />
      <Grid title="Lançamentos" products={latest} />
    </>
  );
}

function Grid({ title, products }: { title: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="container-x mt-14">
      <h2 className="mb-6 text-2xl font-bold">{title}</h2>
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} p={p} />)}
      </div>
    </section>
  );
}
