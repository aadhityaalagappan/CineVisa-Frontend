import { useEffect, useState } from "react";
import { CATALOG } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { COUNTDOWN_SECONDS, countdownNumber } from "@/lib/cinevisa-presentation";

/* ---------- Film-leader countdown (3 → 1) ---------- */
export function Countdown() {
  const [elapsed, setElapsed] = useState(0);
  const [gone, setGone] = useState(false);
  const n = countdownNumber(elapsed);
  const done = n === 0;
  const displayedNumber = Math.max(1, n);

  useEffect(() => {
    if (done) { const t = setTimeout(() => setGone(true), 900); return () => clearTimeout(t); }
    const t = setTimeout(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => clearTimeout(t);
  }, [elapsed, done]);

  if (gone) return null;
  return (
    <div className={`leader fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-700 ${done ? "pointer-events-none opacity-0" : ""}`}>
      <div className="film-grain absolute inset-0" />
      <div className="absolute inset-x-0 top-1/2 h-px bg-foreground/30" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-foreground/30" />
      <div className="relative h-[70vmin] w-[70vmin]">
        <div key={displayedNumber} className="leader-sweep absolute inset-0 rounded-full" />
        <div className="absolute inset-[6%] rounded-full border-4 border-foreground/70" />
        <div className="absolute inset-[12%] rounded-full border-2 border-foreground/40" />
        <span key={`n${displayedNumber}`} className="absolute inset-0 flex items-center justify-center font-display text-[38vmin] font-bold leading-none text-foreground animate-in zoom-in-75 fade-in duration-300">
          {displayedNumber}
        </span>
      </div>
      <Button variant="ghost" onClick={() => setElapsed(COUNTDOWN_SECONDS)} className="absolute bottom-6 right-5 text-xs uppercase text-muted-foreground hover:text-primary sm:bottom-8 sm:right-8">
        Skip intro →
      </Button>
      <p className="absolute bottom-9 left-5 text-[10px] uppercase text-muted-foreground sm:left-8 sm:text-xs">Now presenting · CineVisa</p>
    </div>
  );
}

/* ---------- Scrolling marquee of famous lines ---------- */
const QUOTES = [
  "“Here’s looking at you, kid.” — Casablanca",
  "“I’ll be back.” — The Terminator",
  "“May the Force be with you.” — Star Wars",
  "“You’re gonna need a bigger boat.” — Jaws",
  "“Why so serious?” — The Dark Knight",
  "“I see dead people.” — The Sixth Sense",
  "“Life is like a box of chocolates.” — Forrest Gump",
  "“You talking to me?” — Taxi Driver",
  "“Just keep swimming.” — Finding Nemo",
  "“Kabhi kabhi jeetne ke liye kuch haarna padta hai.” — Baazigar",
  "“You know what kind of plan never fails? No plan at all.” — Parasite",
  "“To infinity and beyond!” — Toy Story",
];
export function QuoteMarquee({ reverse = false }: { reverse?: boolean }) {
  const list = [...QUOTES, ...QUOTES];
  return (
    <div className="marquee-strip relative overflow-hidden border-y border-primary/30 py-4">
      <div className={`flex w-max gap-12 whitespace-nowrap ${reverse ? "marquee-right" : "marquee-left"}`}>
        {list.map((q, i) => (
          <span key={i} className="font-display text-xl italic text-foreground/80">
            {q} <span className="ml-12 text-primary">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Posters drifting across a section ---------- */
export function FlyingPosters({ count = 6 }: { count?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {CATALOG.slice(0, count).map((t, i) => (
        <img key={t.id} src={t.poster} alt="" loading="lazy"
          className="fly-poster absolute w-24 rounded-lg opacity-25 shadow-poster md:w-32"
          style={{ top: `${8 + ((i * 37) % 80)}%`, animationDelay: `${-i * 6}s`, animationDuration: `${30 + (i % 3) * 8}s`, "--rot": `${(i % 2 ? 1 : -1) * (8 + i * 3)}deg` } as React.CSSProperties} />
      ))}
    </div>
  );
}

/* ---------- Iconic props: subtle nods ---------- */
const PROPS = [
  { e: "💊", t: "Red or blue? — The Matrix" },
  { e: "💍", t: "My precious — The Lord of the Rings" },
  { e: "🍫", t: "Box of chocolates — Forrest Gump" },
  { e: "🎈", t: "A red balloon — It" },
  { e: "🦈", t: "Bigger boat — Jaws" },
  { e: "🎩", t: "Charlie’s bowler — Modern Times" },
  { e: "🕶️", t: "Agents in black — Men in Black" },
  { e: "🃏", t: "Why so serious? — The Dark Knight" },
  { e: "🚲", t: "E.T. phone home" },
  { e: "🍿", t: "Intermission" },
  { e: "🌹", t: "Rosebud — Citizen Kane" },
  { e: "⏳", t: "Time — Interstellar" },
];
export function Props({ seed = 0, n = 4 }: { seed?: number; n?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {Array.from({ length: n }).map((_, i) => {
        const p = PROPS[(seed + i * 5) % PROPS.length];
        if (!p) return null;
        const left = i % 2 ? 88 - (i * 7) % 20 : 3 + (i * 9) % 15;
        return (
          <div key={i} title={p.t} className="prop absolute text-6xl md:text-7xl"
            style={{ top: `${10 + (i * 23) % 75}%`, left: `${left}%`, animationDelay: `${-i * 2}s` }}>
            {p.e}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Clapperboard scene header ---------- */
export function Clapper({ scene, take, title }: { scene: string | number; take: number; title: string }) {
  return (
    <div className="mb-4 inline-flex overflow-hidden rounded-lg border border-foreground/20 text-xs">
      <div className="clapper-stripes w-10" />
      <div className="flex gap-4 bg-foreground/5 px-3 py-1.5 font-mono uppercase tracking-widest">
        <span>Scene <b className="text-primary">{scene}</b></span>
        <span>Take <b className="text-primary">{take}</b></span>
        <span className="text-muted-foreground">{title}</span>
      </div>
    </div>
  );
}
