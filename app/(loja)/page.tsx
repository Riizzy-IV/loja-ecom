import Link from "next/link";
import { db } from "@/lib/db";
import { store } from "@/store.config";
import { Hero } from "@/components/hero";
import { ProductCard, type CardProduct } from "@/components/product-card";

const withVariants = { variants: { orderBy: { order: "asc" as const } } };

export default async function Home() {
  const categories = await db.category.findMany({ where: { parentId: null, showOnHome: true }, orderBy: { order: "asc" } });
  const bySlug = (slug: string) =>
    db.product.findMany({ where: { active: true, category: { OR: [{ slug }, { parent: { slug } }] } }, include: withVariants, take: 8, orderBy: { createdAt: "desc" } });

  const [featured, tees, pants, coats] = await Promise.all([
    db.product.findMany({ where: { active: true, featured: true }, include: withVariants, take: 8, orderBy: { createdAt: "desc" } }),
    bySlug("t-shirts"), bySlug("calcas"), bySlug("casacos"),
  ]);

  return (
    <>
      <Hero slides={store.heroSlides} />

      <section className="border-b">
        <div className="container-x grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
          {store.benefits.map((b) => (
            <div key={b.title} className="flex items-center gap-3">
              <span className="text-2xl">{b.icon}</span>
              <div><p className="text-sm font-bold uppercase">{b.title}</p><p className="text-xs text-gray-500">{b.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x mt-14">
        <Title>Categorias</Title>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-5 lg:grid-cols-9">
          {categories.map((c) => (
            <Link key={c.id} href={`/categoria/${c.slug}`} className="group text-center">
              <div className="aspect-square overflow-hidden rounded-full bg-gray-100">
                {c.image && <img src={c.image} alt={c.name} className="h-full w-full object-cover transition group-hover:scale-110" />}
              </div>
              <p className="mt-2 text-xs font-bold uppercase">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      <Shelf title="Em destaque" products={featured} />
      <Shelf title="T-Shirts do momento" products={tees} href="/categoria/t-shirts" />

      <section className="container-x mt-16 grid gap-4 md:grid-cols-2">
        <Banner href="/categoria/casacos" title="Outono / Inverno" text="Moletons e jaquetas" img="https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=1200" />
        <Banner href="/categoria/queima-de-estoque" title="Queima de estoque" text="Até 50% OFF" img="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200" />
      </section>

      <Shelf title="Calças" products={pants} href="/categoria/calcas" />
      <Shelf title="Coleção Outono/Inverno" products={coats} href="/categoria/casacos" />

      {store.pickup.enabled && (
        <section className="container-x mt-16">
          <div className="grid gap-6 bg-gray-100 p-8 md:grid-cols-2 md:p-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[var(--accent)]">São Paulo</p>
              <h2 className="mt-2 text-3xl font-black uppercase">Escolha como quer receber</h2>
              <p className="mt-3 text-gray-600">Compre online e retire grátis na loja, ou receba em casa com frete grátis acima de R$ 499,99.</p>
            </div>
            <div className="grid gap-3 text-sm">
              <div className="bg-white p-5"><b className="uppercase">📍 Retire na loja</b><p className="text-gray-500">{store.pickup.address}</p></div>
              <div className="bg-white p-5"><b className="uppercase">🚚 Receba em casa</b><p className="text-gray-500">Enviamos para todo o Brasil</p></div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Title({ children, href }: { children: React.ReactNode; href?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between">
      <h2 className="text-2xl font-black uppercase tracking-tight">{children}</h2>
      {href && <Link href={href} className="text-xs font-bold uppercase underline underline-offset-4">Ver tudo</Link>}
    </div>
  );
}

function Shelf({ title, products, href }: { title: string; products: CardProduct[]; href?: string }) {
  if (!products.length) return null;
  return (
    <section className="container-x mt-16">
      <Title href={href}>{title}</Title>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
    </section>
  );
}

function Banner({ href, title, text, img }: { href: string; title: string; text: string; img: string }) {
  return (
    <Link href={href} className="group relative block h-72 overflow-hidden bg-black">
      <img src={img} alt="" className="h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105" />
      <div className="absolute bottom-6 left-6 text-white">
        <p className="text-3xl font-black uppercase">{title}</p>
        <p className="text-sm">{text} →</p>
      </div>
    </Link>
  );
}
