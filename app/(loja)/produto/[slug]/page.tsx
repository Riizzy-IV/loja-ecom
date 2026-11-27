import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { money, parseAttrs, parseImages } from "@/lib/format";
import { store } from "@/store.config";
import { AddToCart } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await db.product.findUnique({ where: { slug: (await params).slug } });
  return p
    ? { title: p.name, description: p.description.slice(0, 160), openGraph: { images: parseImages(p.images).slice(0, 1) } }
    : {};
}

export default async function ProductPage({ params }: P) {
  const p = await db.product.findUnique({ where: { slug: (await params).slug }, include: { category: true } });
  if (!p || !p.active) notFound();

  const images = parseImages(p.images);
  const attrs = Object.entries(parseAttrs(p.attributes)).filter(([, v]) => v);
  const related = p.categoryId
    ? await db.product.findMany({ where: { categoryId: p.categoryId, active: true, NOT: { id: p.id } }, take: 4 })
    : [];
  const pix = store.paymentMethods.find((m) => m.id === "pix");

  return (
    <div className="container-x py-10">
      <nav className="text-sm text-gray-500">
        <Link href="/">Início</Link>
        {p.category && <> / <Link href={`/categoria/${p.category.slug}`}>{p.category.name}</Link></>} / {p.name}
      </nav>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="grid gap-3">
          {images.length
            ? images.map((src, i) => <img key={i} src={src} alt={p.name} className="w-full rounded-[var(--radius)] bg-gray-100" />)
            : <div className="aspect-square rounded-[var(--radius)] bg-gray-100" />}
        </div>
        <div className="md:sticky md:top-24 md:self-start">
          <h1 className="text-3xl font-black">{p.name}</h1>
          {p.sku && <p className="mt-1 text-xs text-gray-400">SKU {p.sku}</p>}
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{money(p.price)}</span>
            {p.comparePrice && p.comparePrice > p.price && (
              <span className="text-lg text-gray-400 line-through">{money(p.comparePrice)}</span>
            )}
          </div>
          {pix && pix.discountPercent > 0 && (
            <p className="mt-1 text-sm text-green-700">
              {money(Math.round(p.price * (1 - pix.discountPercent / 100)))} no PIX
            </p>
          )}
          <p className={`mt-4 text-sm ${p.stock > 0 ? "text-gray-600" : "text-red-600"}`}>
            {p.stock > 0 ? (p.stock <= 5 ? `Restam apenas ${p.stock} unidades` : "Em estoque") : "Esgotado"}
          </p>
          <div className="mt-6">
            <AddToCart product={{ productId: p.id, name: p.name, price: p.price, image: images[0], slug: p.slug, stock: p.stock }} />
          </div>
          {attrs.length > 0 && (
            <dl className="mt-8 divide-y rounded-xl border text-sm">
              {attrs.map(([k, v]) => (
                <div key={k} className="flex justify-between p-3">
                  <dt className="text-gray-500">{k}</dt><dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="mt-8 whitespace-pre-line text-sm leading-relaxed text-gray-700">{p.description}</div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl font-bold">Você também pode gostar</h2>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
