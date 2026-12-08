export interface TasteInput {
  loved: string;
  wantNext: string;
  format: "series" | "movie";
  language: "explore" | "same" | "any";
}

export interface TasteProfile {
  favorite_titles: string[];
  disliked_titles: string[];
  liked_traits: string[];
  disliked_traits: string[];
  reasoning: string;
  self_check_passed: boolean;
}

export interface Recommendation {
  movie_id: string;
  movie: { title: string; poster_url?: string; country: string; language: string; original_language?: string; episode_count?: number; source_url?: string; metadata_source: string };
  rank: number;
  title: string;
  score: number;
  story_fit: number | null;
  character_fit: number | null;
  pacing_fit: number | null;
  emotional_fit: number | null;
  matched_liked_traits: string[];
  caveats: string[];
  confidence: "High" | "Medium" | "Low";
  explanation: string;
}

export interface RecommendationResult {
  recommendations: Recommendation[];
  comparison_note: string;
}

export interface FeedbackResult {
  changed_preferences: { type: "strengthened" | "weakened" | "new"; text: string }[];
  added_likes: string[];
  updated_taste: TasteProfile;
}

const base = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
function identity(storage: Storage, key: string) {
  let id = storage.getItem(key);
  if (!id) { id = crypto.randomUUID(); storage.setItem(key, id); }
  return id;
}
export async function chat(action: string, message: string, progress?: (message: string) => void) {
  const response = await fetch(`${base}/chat/stream`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, message, user_id: identity(localStorage, "cinevisa-user"), session_id: identity(sessionStorage, "cinevisa-session") }) });
  if (!response.ok || !response.body) throw new Error(`Backend request failed (${response.status})`);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let result;
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const frames = buffer.split("\n\n"); buffer = frames.pop() || "";
      for (const frame of frames) {
        const event = frame.split("\n").find(x => x.startsWith("event: "))?.slice(7);
        const data = frame.split("\n").find(x => x.startsWith("data: "))?.slice(6);
        if (!data) continue;
        const payload = JSON.parse(data);
        if (event === "agent_complete" && !payload.failed) progress?.(`${payload.title}: ${payload.message}`);
        if (event === "workflow_error") throw new Error(payload.message);
        if (event === "result") result = payload;
      }
      if (done) break;
    }
  } finally { await reader.cancel(); }
  if (!result || result.status === "error") throw new Error(result?.response || "Workflow ended without a result");
  return result;
}
export async function getTasteProfile(input: TasteInput, progress?: (s: string) => void): Promise<TasteProfile> {
  const r = await chat("taste", input.loved, progress);
  if (!r.taste) throw new Error(r.response);
  return r.taste;
}
export async function getRecommendations(input: TasteInput, progress?: (s: string) => void, followup = ""): Promise<RecommendationResult> {
  const language = { explore: "Explore languages different from the reference title", same: "Use the reference title's language", any: "Any language" }[input.language];
  const r = await chat("recommend", `${input.wantNext || "Recommend based on my taste"}. ${input.loved ? `Reference: ${input.loved}.` : ""} Default format: ${input.format}. Default language preference: ${language}. Explicit requirements in the current request override these defaults. ${followup}`, progress);
  return { recommendations: (r.recommendations || []).map(({ movie, match }: { movie: Recommendation["movie"]; match: Recommendation }) => ({ ...match, movie_id: String(match.movie_id), title: movie.title, movie, confidence: ({ high: "High", medium: "Medium", low: "Low" } as Record<string,string>)[match.confidence.toLowerCase()] || "Low" })), comparison_note: r.ranked?.comparison_note || r.response };
}
export async function getFeedback(note: string, progress?: (s: string) => void): Promise<FeedbackResult> {
  const r = await chat("feedback", note, progress);
  if (!r.feedback_result || !r.taste) throw new Error(r.response);
  return { updated_taste: r.taste, changed_preferences: (r.feedback_result.changed_preferences || []).map((text: string) => ({ type: "new", text })), added_likes: [] };
}

export async function loadTasteProfile(signal?: AbortSignal): Promise<TasteProfile | null> {
  const response = await fetch(`${base}/taste/${encodeURIComponent(identity(localStorage, "cinevisa-user"))}`, { signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not load saved taste (${response.status})`);
  return (await response.json()).taste;
}

export type StoredRec = { movie: Recommendation["movie"] & {id: number}; match: Recommendation };
export type Passport = { collections: {title: string; query: string}[]; history: {id:number; query:string; created:string; recommendations:StoredRec[]}[]; watchlist: {movie_id:string; status:string; recommendation:StoredRec}[] };
export async function loadPassport(): Promise<Passport> {
 const r = await fetch(`${base}/passport/${encodeURIComponent(identity(localStorage,"cinevisa-user"))}`);
 if (!r.ok) throw new Error(`Passport unavailable (${r.status})`); return r.json();
}
export async function updateWatchlist(movie_id:string,status:string) {
 const r = await fetch(`${base}/watchlist`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({user_id:identity(localStorage,"cinevisa-user"),movie_id,status})});
 if (!r.ok) throw new Error(`Could not update watchlist (${r.status})`); return r.json();
}

export type TasteEdit = Pick<TasteProfile, "favorite_titles" | "disliked_titles" | "liked_traits" | "disliked_traits">;
export async function saveTasteProfile(profile: TasteEdit): Promise<TasteProfile> {
  const response = await fetch(`${base}/taste/${encodeURIComponent(identity(localStorage, "cinevisa-user"))}`, {method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(profile)});
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Could not save preferences");
  return data.taste;
}
export function newDiscoverySession() { sessionStorage.removeItem("cinevisa-session"); }

export async function recordTitleFeedback(movie_id:string, verdict:string) {
 const r=await fetch(`${base}/title-feedback`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({user_id:identity(localStorage,"cinevisa-user"),session_id:identity(sessionStorage,"cinevisa-session"),movie_id,verdict})});
 if(!r.ok) throw new Error(`Feedback failed (${r.status})`); return r.json();
}
