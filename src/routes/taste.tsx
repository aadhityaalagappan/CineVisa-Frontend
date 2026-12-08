import { createFileRoute } from "@tanstack/react-router";
import { FlyingPosters, Props, QuoteMarquee } from "@/components/cinevisa/Cinema";
import { Footer, Nav } from "@/components/cinevisa/Nav";
import { Recommender } from "@/components/cinevisa/Recommender";

export const Route = createFileRoute("/taste")({
  head: () => ({
    meta: [
      { title: "CineVisa — What's your taste?" },
      { name: "description", content: "Tell CineVisa what you loved and why, then get up to eight ranked matches from world cinema and refine your taste with a note." },
      { property: "og:title", content: "CineVisa — What's your taste?" },
      { property: "og:description", content: "Taste. Discover. Watch. Personalized matches across languages, tuned to why you loved a film." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Taste,
});

function Taste() {
  return (
    <main className="overflow-x-hidden pt-20">
      <Nav />
      <div className="film-grain pointer-events-none fixed inset-0 z-40" />
      <QuoteMarquee />
      <div className="relative isolate"><FlyingPosters /><Props seed={3} n={5} /><Recommender /></div>
      <QuoteMarquee reverse />
      <Footer />
    </main>
  );
}
