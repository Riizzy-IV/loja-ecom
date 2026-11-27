import { notFound } from "next/navigation";
import { store } from "@/store.config";

// Páginas institucionais. Edite os textos aqui.
const PAGES: Record<string, { title: string; body: React.ReactNode }> = {
  trocas: {
    title: "Trocas e devoluções",
    body: (
      <>
        <p>A primeira troca é grátis em até 7 dias após o recebimento, conforme o Código de Defesa do Consumidor.</p>
        <p>A peça deve estar sem uso, com etiqueta e na embalagem original. Fale com a gente pelo WhatsApp com o número do pedido.</p>
      </>
    ),
  },
  tamanhos: {
    title: "Guia de tamanhos",
    body: (
      <table className="w-full border text-center text-sm">
        <thead className="bg-black text-white"><tr><th className="p-2">Tamanho</th><th>Peito (cm)</th><th>Comprimento (cm)</th></tr></thead>
        <tbody className="divide-y">
          {[["P", "96-100", "70"], ["M", "100-104", "72"], ["G", "104-110", "74"], ["GG", "110-116", "76"], ["XG", "116-122", "78"]].map(([t, a, b]) => (
            <tr key={t}><td className="p-2 font-bold">{t}</td><td>{a}</td><td>{b}</td></tr>
          ))}
        </tbody>
      </table>
    ),
  },
  entrega: {
    title: "Prazos de entrega",
    body: (
      <>
        <p>Enviamos para todo o Brasil. O prazo aparece depois do envio, junto com o código de rastreio.</p>
        <p>Frete grátis em compras acima de R$ 499,99. Em São Paulo, você também pode retirar na loja: {store.pickup.address}.</p>
      </>
    ),
  },
};

export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const page = PAGES[(await params).slug];
  if (!page) notFound();
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="text-3xl font-black uppercase">{page.title}</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-gray-700">{page.body}</div>
    </div>
  );
}
