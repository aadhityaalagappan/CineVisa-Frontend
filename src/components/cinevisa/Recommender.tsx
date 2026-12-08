import { AgentOverlay, type Phase } from "./AgentOverlay";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Clapperboard, Compass, MessageSquare, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

import {
  saveTasteProfile, recordTitleFeedback, getFeedback, getRecommendations, getTasteProfile, loadTasteProfile, updateWatchlist,
  type TasteEdit, type FeedbackResult, type Recommendation, type RecommendationResult, type TasteInput, type TasteProfile,
} from "@/lib/cinevisa-api";
import { FitBar, GhostButton, GoldButton, Reveal, ScoreRing, Tag, useInView } from "./ui";

const LOVED_CHIPS = [
  "Mindhunter — slow-burn tension and complex characters",
  "Parasite — dark humor and unexpected twists",
  "Pride & Prejudice — wit, longing, and a slow romance",
];
const NEXT_CHIPS = ["A tight mystery with no filler", "Something period-set and atmospheric", "Dark, but with a payoff ending"];
const NOTE_CHIPS = ["More detective stories, less supernatural", "More period settings", "Faster pacing"];

const inputCls = "w-full rounded-lg border border-input bg-background/50 p-4 text-sm outline-none transition placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/30";

function Chips({ items, onPick }: { items: string[]; onPick: (s: string) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {items.map((c) => (
        <Button key={c} variant="outline" type="button" onClick={() => onPick(c)}
          className="h-auto min-h-8 max-w-full whitespace-normal rounded-full border-border bg-transparent px-3 py-1.5 text-left text-xs text-muted-foreground transition hover:border-visa-ink hover:bg-visa-ink/5 hover:text-visa-ink">
          {c}
        </Button>
      ))}
    </div>
  );
}

function RecCard({ r, i }: { r: Recommendation; i: number }) {
  const t = r.movie;
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);
  const [verdict, setVerdict] = useState("");
  async function rate(value: string) { setBusy(true); try { await recordTitleFeedback(r.movie_id, value); setVerdict(value); setSaved(value === "Not relevant" ? "Excluded from this session" : "Saved; excluded from future discovery"); } catch(e) { setSaved(String(e)); } finally { setBusy(false); } }
  const { ref, inView } = useInView<HTMLDivElement>(0.25);
  return (
    <Reveal delay={i * 150}>
      <div ref={ref} className="glass group flex flex-col gap-6 overflow-hidden rounded-lg p-5 md:flex-row md:p-6">
        <div className="relative w-full shrink-0 md:w-48">
          {t.poster_url ? <img src={t.poster_url} alt={t.title} className="aspect-[2/3] w-full rounded-lg object-cover shadow-poster transition duration-500 group-hover:-translate-y-1" /> : <div className="aspect-[2/3] grid place-items-center rounded-lg bg-muted text-sm">Poster unavailable</div>}
          <span className="absolute -left-2 -top-2 flex h-11 w-11 items-center justify-center rounded-full bg-gold font-display text-lg font-bold text-primary-foreground shadow-glow">
            #{r.rank}
          </span>
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="break-words font-display text-2xl sm:text-3xl">{r.title}</h3>
              <p className="mt-1 text-sm text-visa-ink">{t.country} · {t.language || t.original_language || "Language unavailable"} · {t.episode_count ? `${t.episode_count} eps` : "Episode count unavailable"}</p>
            </div>
            <ScoreRing score={r.score} run={inView} />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3">
            {r.story_fit != null ? <FitBar label="Story" value={r.story_fit} run={inView} /> : <span className="text-xs text-muted-foreground">Story: unknown</span>}
            {r.character_fit != null ? <FitBar label="Characters" value={r.character_fit} run={inView} delay={120} /> : <span className="text-xs text-muted-foreground">Character: unknown</span>}
            {r.pacing_fit != null ? <FitBar label="Pacing" value={r.pacing_fit} run={inView} delay={240} /> : <span className="text-xs text-muted-foreground">Pacing: unknown</span>}
            {r.emotional_fit != null ? <FitBar label="Emotion" value={r.emotional_fit} run={inView} delay={360} /> : <span className="text-xs text-muted-foreground">Emotional: unknown</span>}
          </div>
          <p className="mt-2 text-xs">Source: {t.metadata_source} {t.source_url && <a className="underline" href={t.source_url} target="_blank" rel="noreferrer">View record</a>}</p>
          <Button variant="outline" onClick={async () => { try { await updateWatchlist(r.movie_id,"saved"); setSaved("Saved to Passport"); } catch(e) {setSaved(String(e));} }}>Save to Passport</Button><span role="status" className="ml-2 text-xs">{saved}</span>
          <div className="mt-4 space-y-2"><p className="text-xs text-muted-foreground">Improve future results without changing Taste DNA.</p><div className="flex flex-wrap gap-2">{["Not relevant", "Watched · enjoyed", "Watched · not for me", "Don't recommend again"].map(v => <Button key={v} variant={verdict===v?"default":"outline"} disabled={busy} onClick={()=>rate(v)}>{v}</Button>)}</div></div>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{r.explanation}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {r.matched_liked_traits.map((x) => <Tag key={x} tone="like">✓ {x}</Tag>)}
            {r.caveats.map((x) => <Tag key={x} tone="dislike">! {x}</Tag>)}
          </div>
          <p className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">
            Confidence <span className="ml-1 text-primary">{r.confidence}</span>
          </p>
        </div>
      </div>
    </Reveal>
  );
}

export function Recommender() {
  const [step, setStep] = useState(1);
  const [input, setInput] = useState<TasteInput>({ loved: "", wantNext: "", format: "series", language: "any" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [events, setEvents] = useState<string[]>([]);
  const [phase, setPhase] = useState<Phase>("taste");
  const [profileStatus, setProfileStatus] = useState("Loading saved preferences…");
  const [reuse, setReuse] = useState(false);
  const setProgress = (message: string) => setEvents(old => [...old, message]);
  const begin = (p: Phase) => { setPhase(p); setEvents([]); };
  const [profile, setProfile] = useState<TasteProfile | null>(null);
  const [recs, setRecs] = useState<RecommendationResult | null>(null);
  const [note, setNote] = useState("");
  const [fb, setFb] = useState<FeedbackResult | null>(null);
  const [round, setRound] = useState(0);
  const [edit, setEdit] = useState<Record<keyof TasteEdit,string> | null>(null);
  const [lasting, setLasting] = useState(false);
  const [lastingNote, setLastingNote] = useState("");
  const fields: {key:keyof TasteEdit; label:string}[] = [{key:"favorite_titles",label:"Favorite titles"},{key:"disliked_titles",label:"Disliked titles"},{key:"liked_traits",label:"What you enjoy"},{key:"disliked_traits",label:"What you avoid"}];
  function openEdit() { setEdit({favorite_titles:profile?.favorite_titles.join("\n")||"",disliked_titles:profile?.disliked_titles.join("\n")||"",liked_traits:profile?.liked_traits.join("\n")||"",disliked_traits:profile?.disliked_traits.join("\n")||""}); }
  async function saveEdit() { if (!edit) return; await run(async()=>{begin("taste");const values = Object.fromEntries(fields.map(({key})=>[key,edit[key].split("\n").map(x=>x.trim()).filter(Boolean)])) as TasteEdit; const updated=await saveTasteProfile(values); setProfile(updated); setReuse(true); setProfileStatus("Saved on your CineVisa backend"); setEdit(null);}); }


  useEffect(() => {
    const controller = new AbortController();
    loadTasteProfile(controller.signal).then(p => { setProfile(p); setReuse(!!p && !new URLSearchParams(window.location.search).has("seed")); setProfileStatus(p ? "Saved on your CineVisa backend" : "Create your first Taste DNA below."); }).catch(e => { if (!controller.signal.aborted) setProfileStatus(e.message); });
    const seed = new URLSearchParams(window.location.search).get("seed");
    const query = new URLSearchParams(window.location.search).get("query");
    if (seed) setInput(old => ({...old, loved: seed}));
    if (query) setInput(old => ({...old, wantNext: query}));
    return () => controller.abort();
  }, []);
  const top = () => document.getElementById("match")?.scrollIntoView({ behavior: "smooth" });

  async function run(work: () => Promise<void>) {
    setLoading(true); setError(""); setEvents([]);
    try { await work(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setLoading(false); }
  }
  async function findMatches() {
    await run(async () => {
      if (!reuse || !profile) { begin("taste"); const p = await getTasteProfile(input, setProgress); setProfile(p); setProfileStatus("Saved on your CineVisa backend"); }
      begin("recommend");
      const r = await getRecommendations(input, setProgress);
      setRecs(r); setStep(2); top();
    });
  }
  async function submitNote() {
    await run(async () => { begin("feedback"); const result = await getFeedback(lastingNote, setProgress); setFb(result); setProfile(result.updated_taste); });
  }
  async function fresh() {
    await run(async () => {
      begin("recommend");
      const r = await getRecommendations(input, setProgress, `Give me different recommendations. Refine using this feedback: ${note}`);
      setRecs(r); setFb(null); setNote(""); setLasting(false); setLastingNote(""); setRound(n => n + 1); setStep(2); top();
    });
  }

  const steps = [
    { label: "Taste", icon: Clapperboard },
    { label: "Discover", icon: Compass },
    { label: "Watch", icon: Play },
  ];

  return (
    <section id="match" className="mx-auto max-w-5xl scroll-mt-20 px-5 py-20 md:py-24">
      <Reveal className="text-center">
        <h2 className="font-display text-4xl sm:text-5xl md:text-6xl">What's your taste?</h2>
        <p className="mt-4 text-sm text-flight">Your personal cinema passport. Discover stories that fit you.</p>
      </Reveal>

      <div className="mt-8 rounded-xl border border-primary/20 bg-card p-5 sm:p-7">
        <div className="flex items-center justify-between"><p className="text-xs uppercase tracking-widest text-primary">My Taste DNA</p><Button variant="outline" disabled={loading} onClick={openEdit}>Edit Taste DNA</Button></div>
        {edit && <div className="mt-4 space-y-3"><p className="text-sm text-muted-foreground">One preference per line. Changes apply to future searches.</p>{fields.map(({key,label})=><label key={key} className="block text-sm">{label}<textarea rows={3} className={inputCls} value={edit[key]} onChange={e=>setEdit(old=>old?{...old,[key]:e.target.value}:old)}/></label>)}<div className="flex gap-2"><Button disabled={loading} onClick={saveEdit}>Save changes</Button><Button variant="outline" disabled={loading} onClick={()=>setEdit(null)}>Cancel</Button></div></div>}<p className="mt-2 text-sm text-muted-foreground">{profileStatus}</p>
        {profile && <><p className="mt-3 text-lg font-display">{profile.reasoning}</p><div className="mt-5 grid gap-4 sm:grid-cols-3">{[["Favorite titles", profile.favorite_titles], ["Disliked titles", profile.disliked_titles], ["What you enjoy", profile.liked_traits], ["What you avoid", profile.disliked_traits]].map(([label, values]) => <div key={String(label)} className="rounded-lg border border-border p-3"><h3 className="mb-2 text-sm font-semibold">{String(label)}</h3><div className="flex flex-wrap gap-1">{(values as string[]).length ? (values as string[]).map(v => <Tag key={v}>{v}</Tag>) : <span className="text-xs text-muted-foreground">Not recorded yet</span>}</div></div>)}</div></>}
      </div>
      {/* Progress */}
      <div className="mx-auto mt-12 max-w-xl">
        <div className="h-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-gold transition-all duration-700" style={{ width: `${(step / 3) * 100}%` }} />
        </div>
        <ol className="mt-4 flex justify-between gap-3 text-xs" aria-label="Your cinema journey">
          {steps.map(({ label, icon: Icon }, i) => (
            <li key={label} aria-current={i + 1 === step ? "step" : undefined} className={`inline-flex items-center gap-2 ${i + 1 <= step ? "text-primary" : "text-muted-foreground"}`}><Icon className="h-4 w-4" /> {label}</li>
          ))}
        </ol>
      </div>

      <div className="mt-12">
        <AgentOverlay open={loading} phase={phase} events={events} />
        {error && <p role="alert" className="mb-4 text-sm text-red-400">{error}</p>}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="mb-6 inline-flex items-center gap-2 text-xs uppercase text-visa-ink"><Clapperboard className="h-4 w-4" /> Taste</p>
            {profile && <label className="mb-5 flex items-center gap-2 text-sm"><input type="checkbox" checked={reuse} onChange={e => setReuse(e.target.checked)} /> Use my saved Taste DNA</label>}
            <label htmlFor="loved" className="block font-display text-2xl">Which film or show stayed with you — and what did you love about it?</label>
            <textarea id="loved" rows={3} className={`${inputCls} mt-3`} value={input.loved}
              placeholder="The slow suspense in Mindhunter, the complex characters, and a twist worth waiting for…"
              onChange={(e) => setInput({ ...input, loved: e.target.value })} />
            <Chips items={LOVED_CHIPS} onPick={(s) => setInput({ ...input, loved: s })} />

            <label htmlFor="want-next" className="mt-10 block font-display text-2xl">What are you in the mood for next?</label>
            <textarea id="want-next" rows={2} className={`${inputCls} mt-3`} value={input.wantNext}
              placeholder="A gripping mystery, a little atmosphere, and an ending that stays with me…"
              onChange={(e) => setInput({ ...input, wantNext: e.target.value })} />
            <Chips items={NEXT_CHIPS} onPick={(s) => setInput({ ...input, wantNext: s })} />

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">Movie or series?
                <select className={`${inputCls} mt-2`} value={input.format}
                  onChange={(e) => setInput({ ...input, format: e.target.value as TasteInput["format"] })}>
                  <option value="series">Series</option><option value="movie">Movie</option>
                </select>
              </label>
              <label className="text-sm font-semibold">Where to next?
                <select className={`${inputCls} mt-2`} value={input.language}
                  onChange={(e) => setInput({ ...input, language: e.target.value as TasteInput["language"] })}>
                  <option value="explore">Explore another country</option><option value="same">A familiar language</option><option value="any">Any language</option>
                </select>
              </label>
            </div>

            <GoldButton className="mt-10 w-full sm:w-auto" disabled={loading || (!input.loved.trim() && !(reuse && profile))} onClick={findMatches}>
              <Compass className="h-4 w-4" /> {loading ? "Finding your next watch…" : "Discover my matches"} {!loading && <ArrowRight className="h-4 w-4" />}
            </GoldButton>
          </div>
        )}

        {step === 2 && profile && recs && (
          <div key={round} className="space-y-8">
            <Reveal>
              <div className="relative border-y border-primary/20 py-6 md:py-8">
                <p className="mb-6 inline-flex items-center gap-2 text-xs uppercase text-flight"><Compass className="h-4 w-4" /> Discover</p>
                <p className="text-xs uppercase tracking-[0.35em] text-primary">Your Taste DNA</p>
                <p className="mt-3 font-display text-2xl leading-snug md:text-3xl">{profile.reasoning}</p>
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Drawn to</p>
                    <div className="flex flex-wrap gap-2">{profile.liked_traits.map((t) => <Tag key={t} tone="like">{t}</Tag>)}</div>
                  </div>
                  <div>
                    <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Loses you</p>
                    <div className="flex flex-wrap gap-2">{profile.disliked_traits.map((t) => <Tag key={t} tone="dislike">{t}</Tag>)}</div>
                  </div>
                </div>
              </div>
            </Reveal>
            {!recs.recommendations.length && <div className="rounded-lg border border-border p-5 text-sm">No matches yet. Try broadening your language or genre preferences.</div>}
            {recs.recommendations.map((r, i) => <RecCard key={r.movie_id} r={r} i={i} />)}
            <p className="text-center text-sm italic text-muted-foreground">{recs.comparison_note}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <GhostButton onClick={() => { setStep(1); top(); }}><ArrowLeft className="h-4 w-4" /> Edit taste</GhostButton>
              <GoldButton onClick={() => { setStep(3); top(); }}><Play className="h-4 w-4" /> Refine results or share feedback</GoldButton>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <p className="mb-6 inline-flex items-center gap-2 text-xs uppercase text-visa-ink"><Play className="h-4 w-4" /> Watch</p>
            <label htmlFor="watch-note" className="block font-display text-2xl">What would you like to change in your next recommendations?</label>
            <textarea id="watch-note" rows={4} className={`${inputCls} mt-3`} value={note}
              placeholder="More detective stories, faster pacing, or a different language…" onChange={(e) => setNote(e.target.value)} />
            <Chips items={NOTE_CHIPS} onPick={setNote} />
            <p className="mt-3 text-sm text-muted-foreground">This only refines your next discovery. It does not change saved Taste DNA.</p>
            <GoldButton className="mt-4" disabled={loading} onClick={fresh}>Discover fresh matches</GoldButton>
            <div className="mt-8 border-t border-border pt-5"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={lasting} onChange={e=>{setLasting(e.target.checked);setFb(null);}}/> Teach CineVisa a lasting preference</label>
            {lasting && <><p className="mt-2 text-sm text-muted-foreground">Only enter preferences you want remembered across future searches.</p><textarea className={`${inputCls} mt-2`} rows={3} value={lastingNote} onChange={e=>{setLastingNote(e.target.value);setFb(null);}} placeholder="I generally enjoy complex characters…"/></>}
            </div>
            {lasting && !fb && (
              <GoldButton className="mt-8" disabled={loading || !lastingNote.trim()} onClick={submitNote}>
                <MessageSquare className="h-4 w-4" /> {loading ? "Updating your taste…" : "Save lasting preference"}
              </GoldButton>
            )}
            {fb && (
              <div className="mt-8 border-t border-visa-ink/30 pt-6 animate-in fade-in zoom-in-95 duration-700">
                <p className="font-display text-2xl text-visa-ink">Your taste, refined</p>
                <ul className="mt-4 space-y-2">
                  {fb.changed_preferences.map((c, i) => (
                    <li key={c.text} className="flex items-center gap-3 text-sm animate-in fade-in slide-in-from-left-4 fill-mode-both"
                      style={{ animationDelay: `${300 + i * 200}ms`, animationDuration: "600ms" }}>
                      <Tag tone={c.type === "weakened" ? "dislike" : c.type === "new" ? "gold" : "like"}>
                        {c.type === "strengthened" ? "▲" : c.type === "weakened" ? "▼" : "+"} {c.type}
                      </Tag>
                      {c.text}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  {fb.added_likes.map((l) => <Tag key={l} tone="like">+ {l}</Tag>)}
                </div>
                <GoldButton className="mt-6" disabled={loading} onClick={fresh}>
                   <Compass className="h-4 w-4" /> {loading ? "Finding…" : "Discover fresh matches"}
                </GoldButton>
              </div>
            )}
            <div className="mt-6">
              <GhostButton onClick={() => { setStep(2); top(); }}><ArrowLeft className="h-4 w-4" /> Back to discoveries</GhostButton>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
