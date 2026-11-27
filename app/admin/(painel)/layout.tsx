import Link from "next/link";
import { store } from "@/store.config";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

const NAV = [
  ["/admin", "Dashboard"],
  ["/admin/pedidos", "Pedidos"],
  ["/admin/produtos", "Produtos"],
  ["/admin/categorias", "Categorias"],
  ["/admin/cupons", "Cupons"],
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-56 shrink-0 border-r bg-white p-4">
        <p className="mb-6 px-2 text-lg font-black">{store.name}</p>
        <nav className="space-y-1">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="block rounded-lg px-3 py-2 text-sm font-medium hover:bg-gray-100">{label}</Link>
          ))}
        </nav>
        <div className="mt-8 space-y-1 border-t pt-4">
          <Link href="/" target="_blank" className="block px-3 py-2 text-sm text-gray-500">Ver loja ↗</Link>
          <form action={logout}><button className="px-3 py-2 text-sm text-gray-500">Sair</button></form>
        </div>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
