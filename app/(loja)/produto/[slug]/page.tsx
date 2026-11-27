import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { discountPct, installments, money, parseAttrs, parseImages, pixPrice } from "@/lib/format";
import { store } from "@/store.config";
import { AddToCart } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";

type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await db.product.findUnique({ where: { slug: (await params).slug } });
  return p ? { title: p.name, description: p.description.slice(0, 160), openGraph: { images: parseImages(p.images).slice(0, 1) } } : {};
}

export default async function ProductPage({ params }: P) {
  const p = await db.product.findUnique({
    where: { slug: (await params).slug },
    include: { category: { include: { parent: true } }, variants: { orderBy: { order: "asc" } } },
  });
  if (!p || !p.active) notFound();

  const images = parseImages(p.images);
  const attrs = Object.entries(parseAttrs(p.attributes)).filter(([, v]) => v);
  const off = discountPct(p.price, p.comparePrice);
  const related = p.categoryId
    ? await db.product.findMany({
        where: { categoryId: p.categoryId, active: true, NOT: { id: p.id } },
        include: { variants: { orderBy: { order: "asc" } } }, take: 4,
      })
    : [];

  return (
    <div className="container-x py-8">
      <nav className="text-xs uppercase tracking-wide text-gray-500">
        <Link href="/">Início</Link>
        {p.category?.parent && <> / <Link href={`/categoria/${p.category.parent.slug}`}>{p.category.parent.name}</Link></>}
        {p.category && <> / <Link href={`/categoria/${p.category.slug}`}>{p.category.name}</Link></>}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-[1.2fr_1fr]">
        <div className="grid grid-cols-2 gap-2">
          {images.map((src, i) => (
            <img key={i} src={src} alt={p.name} className={`w-full bg-gray-100 object-cover ${i === 0 ? "col-span-2 aspect-[4/5]" : "aspect-[3/4]"}`} />
          ))}
          {!images.length && <div className="col-span-2 aspect-[4/5] bg-gray-100" />}
        </div>

        <div className="md:sticky md:top-32 md:self-start">
          {p.brand && <p className="text-xs font-bold uppercase tracking-[0.3em] text-gray-500">{p.brand}</p>}
          <h1 className="mt-1 text-2xl font-black uppercase leading-tight md:text-3xl">{p.name}</h1>
          {p.sku && <p className="mt-1 text-xs text-gray-400">Ref. {p.sku}</p>}

          <div className="mt-5">
            {off > 0 && (
              <p className="text-sm">
                <span className="text-gray-400 line-through">{money(p.comparePrice!)}</span>
                <span className="ml-2 bg-[var(--accent)] px-2 py-0.5 text-xs font-bold text-white">-{off}% OFF</span>
              </p>
            )}
            <p className="mt-1 text-3xl font-black">{money(p.price)}</p>
            <p className="text-sm text-gray-600">ou {installments(p.price).label}</p>
            <p className="mt-1 text-sm font-bold text-green-700">{money(pixPrice(p.price))} no PIX</p>
          </div>

          <div className="mt-6">
            <AddToCart
              product={{ productId: p.id, name: p.name, price: p.price, image: images[0], slug: p.slug }}
              variants={p.variants.map((v) => ({ id: v.id, size: v.size, stock: v.stock }))}
            />
          </div>
          <Link href="/info/tamanhos" className="mt-3 inline-block text-xs underline">📏 Guia de tamanhos</Link>

          <div className="mt-6 grid gap-2 border p-4 text-sm">
            <p>🚚 <b>Frete grátis</b> acima de {money(store.shipping.freeAbove)}</p>
            {store.pickup.enabled && <p>📍 <b>Retire grátis</b> na loja em São Paulo</p>}
            <p>🔁 <b>Primeira troca grátis</b> em até 7 dias</p>
          </div>

          <details className="mt-6 border-t py-4" open>
            <summary className="cursor-pointer text-sm font-bold uppercase">Descrição</summary>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-700">{p.description}</p>
          </details>
          {attrs.length > 0 && (
            <details className="border-t py-4">
              <summary className="cursor-pointer text-sm font-bold uppercase">Detalhes</summary>
              <dl className="mt-3 space-y-1 text-sm">
                {attrs.map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-gray-500">{k}</dt><dd>{v}</dd></div>)}
              </dl>
            </details>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl font-black uppercase">Combine com</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
