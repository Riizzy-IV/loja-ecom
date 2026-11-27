import Link from "next/link";
import { db } from "@/lib/db";
import { store } from "@/store.config";
import { money } from "@/lib/format";
import { CartProvider } from "@/components/cart";
import { CartBadge } from "@/components/cart-badge";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const categories = await db.category.findMany({ orderBy: { order: "asc" } });
  return (
    <CartProvider>
      <div className="bg-[var(--primary)] py-2 text-center text-xs text-white">
        Frete grátis acima de {money(store.shipping.freeAbove)}
      </div>
      <header className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur">
        <div className="container-x flex items-center gap-6 py-4">
          <Link href="/" className="text-xl font-black tracking-tight">{store.name}</Link>
          <nav className="hidden gap-5 text-sm md:flex">
            {categories.map((c) => (
              <Link key={c.id} href={`/categoria/${c.slug}`} className="hover:text-[var(--accent)]">{c.name}</Link>
            ))}
          </nav>
          <form action="/busca" className="ml-auto hidden sm:block">
            <input name="q" placeholder="Buscar produtos..." className="input w-64" />
          </form>
          <CartBadge />
        </div>
      </header>
      <main className="min-h-[60vh]">{children}</main>
      <footer className="mt-20 border-t bg-gray-50">
        <div className="container-x grid gap-8 py-12 text-sm md:grid-cols-3">
          <div>
            <p className="text-lg font-black">{store.name}</p>
            <p className="mt-2 text-gray-500">{store.tagline}</p>
          </div>
          <div>
            <p className="font-semibold">Categorias</p>
            <ul className="mt-2 space-y-1 text-gray-500">
              {categories.map((c) => <li key={c.id}><Link href={`/categoria/${c.slug}`}>{c.name}</Link></li>)}
            </ul>
          </div>
          <div>
            <p className="font-semibold">Atendimento</p>
            <p className="mt-2 text-gray-500">{store.contact.email}</p>
            <a className="text-gray-500" href={`https://wa.me/${store.contact.whatsapp}`}>WhatsApp</a>
          </div>
        </div>
        <p className="pb-6 text-center text-xs text-gray-400">© {new Date().getFullYear()} {store.name}</p>
      </footer>
    </CartProvider>
  );
}
