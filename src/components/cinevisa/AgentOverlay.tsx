import { CheckCircle2, Circle, Loader2, Clapperboard } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
export const stages = {
  taste: ["Taste Memory", "Taste Agent", "Response"],
  recommend: ["Taste Memory", "Intent Agent", "Hybrid Retrieval", "Discovery Agent", "Similarity Agent", "Response"],
  feedback: ["Taste Memory", "Feedback Agent", "Response"],
};
export type Phase = keyof typeof stages;
export function AgentOverlay({ open, phase, events }: { open: boolean; phase: Phase; events: string[] }) {
  const expected = stages[phase];
  const done = expected.filter(s => events.some(e => e.startsWith(s + ":")));
  const next = expected.find(s => !done.includes(s));
  const percent = Math.min(95, Math.round(done.length / expected.length * 100));
  return <Dialog open={open}><DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg [&>button]:hidden" onEscapeKeyDown={e => e.preventDefault()} onPointerDownOutside={e => e.preventDefault()}>
    <Clapperboard className="h-8 w-8 text-primary"/><DialogTitle className="font-display text-2xl">{phase === "taste" ? "Understanding your taste" : phase === "feedback" ? "Refining your Taste DNA" : "Finding your next watch"}</DialogTitle>
    <DialogDescription>Live workflow progress · completed stages, not elapsed time.</DialogDescription>
    <div className="flex justify-between text-xs text-muted-foreground"><span>{done.length} of {expected.length} planned stages</span><span>{percent}%</span></div>
    <div role="progressbar" aria-label="Workflow progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="h-2 rounded-full bg-muted"><div className="h-full rounded-full bg-gold transition-all duration-500" style={{width: `${percent}%`}}/></div>
    <ol className="space-y-3" aria-live="polite">{expected.map(s => { const event = events.find(e => e.startsWith(s + ":")); return <li key={s} className="flex gap-3 rounded-lg border border-border p-3">{event ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400"/> : s === next ? <Loader2 className="h-5 w-5 shrink-0 animate-spin text-primary"/> : <Circle className="h-5 w-5 shrink-0 text-muted-foreground"/>}<div><p className="text-sm font-medium">{s}</p><p className="text-xs text-muted-foreground">{event ? event.slice(s.length+2) : s === next ? "Awaiting workflow update…" : "Pending"}</p></div></li>; })}</ol>
    <p className="text-xs text-muted-foreground">Some stages may be skipped if no matches are found or clarification is needed.</p>
  </DialogContent></Dialog>;
}
