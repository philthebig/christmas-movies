/**
 * Finds cover images on TMDB (themoviedb.org). Used by the server actions and the
 * deploy script. Without TMDB_API_TOKEN everything still works, just without lookups.
 */
type Result = { title?: string; original_title?: string; release_date?: string; poster_path?: string | null };

export const postersEnabled = () => Boolean(process.env.TMDB_API_TOKEN?.trim());

const normalise = (text = "") => text.toLowerCase().replace(/[^a-z0-9]/g, "");

export async function findPoster(title: string, year: number): Promise<string | null> {
  const token = process.env.TMDB_API_TOKEN?.trim();
  if (!token) return null;

  // TMDB issues a long "read access token" and a short "API key"; either works.
  const isReadToken = token.includes(".");
  const params = new URLSearchParams({ query: title, primary_release_year: String(year), include_adult: "false" });
  if (!isReadToken) params.set("api_key", token);

  try {
    const response = await fetch(`https://api.themoviedb.org/3/search/movie?${params}`, {
      headers: isReadToken ? { Authorization: `Bearer ${token}` } : {},
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    if (!response.ok) {
      console.warn(`Poster lookup failed for "${title}": TMDB answered ${response.status}.`);
      return null;
    }
    const { results = [] } = (await response.json()) as { results?: Result[] };
    // Only accept the right year, so a remake or sequel never borrows the wrong cover.
    const sameYear = results.filter((r) => r.poster_path && r.release_date?.startsWith(String(year)));
    const wanted = normalise(title);
    const best =
      sameYear.find((r) => normalise(r.title) === wanted || normalise(r.original_title) === wanted) ?? sameYear[0];
    return best ? `https://image.tmdb.org/t/p/w500${best.poster_path}` : null;
  } catch (error) {
    console.warn(`Poster lookup failed for "${title}":`, error instanceof Error ? error.message : error);
    return null;
  }
}
