"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Slide = { title: string; subtitle: string; cta: string; href: string; image: string };

export function Hero({ slides }: { slides: readonly Slide[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  return (
    <section className="relative h-[70vh] min-h-[420px] overflow-hidden bg-black">
      {slides.map((s, idx) => (
        <div key={idx} className={`absolute inset-0 transition-opacity duration-1000 ${idx === i ? "opacity-100" : "pointer-events-none opacity-0"}`}>
          <img src={s.image} alt="" className="h-full w-full object-cover opacity-70" />
          <div className="container-x absolute inset-0 flex flex-col items-start justify-end pb-20 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[var(--accent)]">Piolho Imports</p>
            <h2 className="mt-2 max-w-2xl text-4xl font-black uppercase leading-none md:text-6xl">{s.title}</h2>
            <p className="mt-3 text-lg opacity-90">{s.subtitle}</p>
            <Link href={s.href} className="mt-6 bg-white px-8 py-4 text-sm font-bold uppercase tracking-wider text-black hover:bg-[var(--accent)] hover:text-white">
              {s.cta}
            </Link>
          </div>
        </div>
      ))}
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((_, idx) => (
          <button key={idx} onClick={() => setI(idx)} aria-label={`Slide ${idx + 1}`}
            className={`h-1 transition-all ${idx === i ? "w-10 bg-white" : "w-5 bg-white/40"}`} />
        ))}
      </div>
    </section>
  );
}

export function Announcements({ items }: { items: readonly string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 3500);
    return () => clearInterval(t);
  }, [items.length]);
  return (
    <div className="bg-black py-2 text-center text-xs font-semibold uppercase tracking-widest text-white">
      {items[i]}
    </div>
  );
}
