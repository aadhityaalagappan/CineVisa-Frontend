import { Link, useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

const tab = "h-auto rounded-full px-3 py-1.5 sm:px-4";

export function Nav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const onTaste = path === "/taste";

  // Already on the home page? The hash may not change, so scroll by hand.
  const scrollToCollection = () => {
    if (!onTaste) document.getElementById("collection")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-background/85 px-4 py-4 backdrop-blur-md sm:px-6"
    >
      <Button asChild variant="ghost" className="h-auto p-0 font-display text-xl font-semibold hover:bg-transparent">
        <Link to="/">Cine<span className="text-gold italic">Visa</span></Link>
      </Button>
      <div className="glass flex gap-1 rounded-full p-1 text-sm">
        <Button asChild variant="ghost" className={`${tab} ${onTaste ? "text-muted-foreground" : "text-foreground"}`}>
          <Link to="/" hash="collection" onClick={scrollToCollection}>Passport</Link>
        </Button>
        <Button asChild variant="ghost" className={`${tab} ${onTaste ? "text-primary" : "text-muted-foreground"}`}>
          <Link to="/taste">My taste</Link>
        </Button>
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border py-10 text-center text-xs text-muted-foreground">
      CineVisa · Poster images via TMDB · Class demo
    </footer>
  );
}
