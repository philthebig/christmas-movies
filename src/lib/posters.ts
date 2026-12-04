/**
 * Talks to TMDB (themoviedb.org): finds cover images for the server actions and the
 * deploy script, and powers the title suggestions in the add dialog.
 * Without TMDB_API_TOKEN everything still works, just without lookups.
 */
type Result = {
  id?: number;
  title?: string;
  original_title?: string;
  release_date?: string;
  poster_path?: string | null;
  popularity?: number;
};

export type MovieSuggestion = { id: number; title: string; year: number; posterUrl: string | null };

export const postersEnabled = () => Boolean(process.env.TMDB_API_TOKEN?.trim());

const normalise = (text = "") => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const posterUrl = (path: string, size = "w500") => `https://image.tmdb.org/t/p/${size}${path}`;

/** Runs a TMDB movie search. Returns null when there is no token or the request fails. */
async function searchTmdb(query: Record<string, string>, label: string): Promise<Result[] | null> {
  const token = process.env.TMDB_API_TOKEN?.trim();
  if (!token) return null;

  // TMDB issues a long "read access token" and a short "API key"; either works.
  const isReadToken = token.includes(".");
  const params = new URLSearchParams({ ...query, include_adult: "false" });
  if (!isReadToken) params.set("api_key", token);

  try {
    const response = await fetch(`https://api.themoviedb.org/3/search/movie?${params}`, {
      headers: isReadToken ? { Authorization: `Bearer ${token}` } : {},
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!response.ok) {
      console.warn(`TMDB lookup failed for "${label}": TMDB answered ${response.status}.`);
      return null;
    }
    const { results = [] } = (await response.json()) as { results?: Result[] };
    return results;
  } catch (error) {
    console.warn(`TMDB lookup failed for "${label}":`, error instanceof Error ? error.message : error);
    return null;
  }
}

export async function findPoster(title: string, year: number): Promise<string | null> {
  const results = await searchTmdb({ query: title, primary_release_year: String(year) }, title);
  if (!results) return null;
  // Only accept the right year, so a remake or sequel never borrows the wrong cover.
  const sameYear = results.filter((r) => r.poster_path && r.release_date?.startsWith(String(year)));
  const wanted = normalise(title);
  const best =
    sameYear.find((r) => normalise(r.title) === wanted || normalise(r.original_title) === wanted) ?? sameYear[0];
  return best?.poster_path ? posterUrl(best.poster_path) : null;
}

/** Up to `limit` released films matching a partly typed title, most popular first. */
export async function suggestMovies(query: string, limit = 6): Promise<MovieSuggestion[]> {
  const results = await searchTmdb({ query }, query);
  if (!results) return [];
  return results
    .filter((r) => r.id && r.title && /^\d{4}/.test(r.release_date ?? ""))
    .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
    .slice(0, limit)
    .map((r) => ({
      id: r.id!,
      title: r.title!,
      year: Number(r.release_date!.slice(0, 4)),
      posterUrl: r.poster_path ? posterUrl(r.poster_path) : null,
    }));
}
