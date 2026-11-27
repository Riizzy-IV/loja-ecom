import Link from "next/link";
import { db } from "@/lib/db";
import { store } from "@/store.config";
import { CartProvider } from "@/components/cart";
import { CartBadge, CartDrawer } from "@/components/cart-badge";
import { Announcements } from "@/components/hero";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const categories = await db.category.findMany({
    where: { parentId: null }, orderBy: { order: "asc" },
    include: { children: { orderBy: { order: "asc" } } },
  });

  return (
    <CartProvider>
      <Announcements items={store.announcements} />
      <header className="sticky top-0 z-30 border-b bg-white">
        <div className="container-x flex items-center gap-4 py-4">
          <Link href="/" className="text-2xl font-black uppercase tracking-tighter">
            Piolho<span className="text-[var(--accent)]">.</span>
            <span className="ml-1 text-xs font-bold tracking-[0.3em] text-gray-500">IMPORTS</span>
          </Link>
          <form action="/busca" className="mx-auto hidden w-full max-w-md md:block">
            <input name="q" placeholder="O que você procura?" className="input !rounded-full !bg-gray-100 !px-5" />
          </form>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <CartBadge />
          </div>
        </div>
        <nav className="hidden border-t lg:block">
          <ul className="container-x flex justify-center gap-1 text-[13px] font-semibold uppercase tracking-wide">
            {categories.map((c) => (
              <li key={c.id} className="group relative">
                <Link href={`/categoria/${c.slug}`}
                  className={`block px-3 py-3 hover:text-[var(--accent)] ${c.slug === "queima-de-estoque" ? "text-[var(--accent)]" : ""}`}>
                  {c.name}
                </Link>
                {c.children.length > 0 && (
                  <div className="invisible absolute left-0 top-full min-w-52 border bg-white p-4 opacity-0 shadow-lg transition group-hover:visible group-hover:opacity-100">
                    <Link href={`/categoria/${c.slug}`} className="block py-1 font-bold normal-case">Ver tudo em {c.name}</Link>
                    {c.children.map((s) => (
                      <Link key={s.id} href={`/categoria/${s.slug}`} className="block py-1 font-normal normal-case text-gray-600 hover:text-black">{s.name}</Link>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>
        {/* menu mobile: rolagem horizontal */}
        <nav className="flex gap-4 overflow-x-auto border-t px-4 py-3 text-xs font-semibold uppercase lg:hidden">
          {categories.map((c) => <Link key={c.id} href={`/categoria/${c.slug}`} className="whitespace-nowrap">{c.name}</Link>)}
        </nav>
      </header>

      <main className="min-h-[60vh]">{children}</main>

      <footer className="mt-24 bg-black text-white">
        <div className="container-x grid gap-10 py-14 text-sm md:grid-cols-4">
          <div>
            <p className="text-2xl font-black uppercase">Piolho<span className="text-[var(--accent)]">.</span></p>
            <p className="mt-3 text-gray-400">{store.tagline}</p>
            <a href={`https://instagram.com/${store.contact.instagram}`} className="mt-4 inline-block text-gray-300 underline">@{store.contact.instagram}</a>
          </div>
          <div>
            <p className="font-bold uppercase tracking-wider">Categorias</p>
            <ul className="mt-3 space-y-2 text-gray-400">
              {categories.map((c) => <li key={c.id}><Link href={`/categoria/${c.slug}`} className="hover:text-white">{c.name}</Link></li>)}
            </ul>
          </div>
          <div>
            <p className="font-bold uppercase tracking-wider">Ajuda</p>
            <ul className="mt-3 space-y-2 text-gray-400">
              <li><Link href="/info/trocas" className="hover:text-white">Trocas e devoluções</Link></li>
              <li><Link href="/info/tamanhos" className="hover:text-white">Guia de tamanhos</Link></li>
              <li><Link href="/info/entrega" className="hover:text-white">Prazos de entrega</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-bold uppercase tracking-wider">Atendimento</p>
            <p className="mt-3 text-gray-400">{store.contact.email}</p>
            <p className="text-gray-400">{store.contact.city}</p>
            <p className="mt-4 font-bold uppercase tracking-wider">Pagamento</p>
            <p className="mt-2 text-gray-400">PIX · Visa · Mastercard · Elo · Amex</p>
          </div>
        </div>
        <p className="border-t border-white/10 py-5 text-center text-xs text-gray-500">© {new Date().getFullYear()} {store.name}. Todos os direitos reservados.</p>
      </footer>

      <a href={`https://wa.me/${store.contact.whatsapp}`} target="_blank" aria-label="WhatsApp"
        className="fixed bottom-5 right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-lg transition hover:scale-110">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.7-.1 1.3Z"/></svg>
      </a>
      <CartDrawer />
    </CartProvider>
  );
}
