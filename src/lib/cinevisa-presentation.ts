export const COUNTDOWN_SECONDS = 3;

export function countdownNumber(elapsedSeconds: number): number {
  return Math.max(0, COUNTDOWN_SECONDS - Math.floor(elapsedSeconds));
}

export function countPassports(titles: readonly { country: string }[]): number {
  return new Set(titles.map((title) => title.country)).size;
}