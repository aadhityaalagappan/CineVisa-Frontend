import { createFileRoute, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { Hero } from "@/components/cinevisa/Hero";
import { Collection } from "@/components/cinevisa/Collection";
import { Countdown, Props, QuoteMarquee } from "@/components/cinevisa/Cinema";
import { Footer, Nav } from "@/components/cinevisa/Nav";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CineVisa — Lights. Camera. Recommendation." },
      { name: "description", content: "Taste. Discover. Watch. Explore CineVisa’s collection across five countries and find your next movie or series." },
      { property: "og:title", content: "CineVisa — World cinema, matched to your taste" },
      { property: "og:description", content: "Lights. Camera. Recommendation. A passport to world cinema, matched to your taste." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const hash = useRouterState({ select: (s) => s.location.hash });

  // Arriving from /taste with #collection should land on the collection, not the top.
  // Posters and fonts keep landing after mount, so re-check a few times.
  useEffect(() => {
    const id = hash.replace(/^#/, "");
    if (!id) return;
    const timers = [0, 200, 500, 900, 1400].map((ms) =>
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "auto", block: "start" }), ms),
    );
    return () => timers.forEach(clearTimeout);
  }, [hash]);

  return (
    <main className="overflow-x-hidden">
      <Nav />
      <Countdown />
      <div className="film-grain pointer-events-none fixed inset-0 z-40" />
      <Hero />
      <QuoteMarquee />
      <div className="relative isolate"><Props seed={1} /><Collection /></div>
      <QuoteMarquee reverse />
      <Footer />
    </main>
  );
}
