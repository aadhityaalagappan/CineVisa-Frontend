import { useNavigate } from "@tanstack/react-router";
import { CATALOG } from "@/lib/catalog";
import { ArrowDown, Clapperboard, Compass } from "lucide-react";
import { GhostButton, GoldButton } from "./ui";
import { Props } from "./Cinema";

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export function Hero() {
  const navigate = useNavigate();
  const cols = [0, 1, 2, 3, 4, 5].map((i) => {
    const list = [...CATALOG.slice(i), ...CATALOG.slice(0, i)];
    return [...list, ...list];
  });
  return (
    <section className="relative flex min-h-[min(680px,84svh)] items-center justify-center overflow-hidden py-28">
      <div className="absolute inset-0 -z-10 flex gap-4 opacity-45 [transform:rotate(-8deg)_scale(1.35)]">
        {cols.map((col, i) => (
          <div key={i} className={`flex min-w-[140px] flex-1 flex-col gap-4 ${i % 2 ? "marquee-down" : "marquee-up"}`}>
            {col.map((t, j) => (
              <img key={j} src={t.poster} alt="" loading="lazy" className="aspect-[2/3] w-full rounded-xl object-cover shadow-poster" />
            ))}
          </div>
        ))}
      </div>
      <div className="hero-shade absolute inset-0 -z-10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-background to-transparent" />

      <div className="curtain-l" /><div className="curtain-r" />
      <Props seed={0} n={4} />
      <div className="w-full px-6 text-center">
        <p className="mb-6 inline-flex items-center gap-2 text-xs uppercase text-flight animate-in fade-in duration-1000"><Compass className="h-4 w-4" /> A passport to world cinema</p>
        <h1 className="font-display text-6xl font-semibold leading-none sm:text-8xl md:text-[8rem] lg:text-[10rem] animate-in fade-in slide-in-from-bottom-6 duration-1000">
          Cine<span className="text-gold italic">Visa</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground sm:text-2xl animate-in fade-in duration-1000 delay-300">
          Lights. Camera. Recommendation.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-500">
          <GoldButton onClick={() => navigate({ to: "/taste" })}><Clapperboard className="h-4 w-4" /> Find my next watch</GoldButton>
          <GhostButton onClick={() => go("collection")}>Collection <ArrowDown className="h-4 w-4" /></GhostButton>
        </div>
      </div>
    </section>
  );
}
