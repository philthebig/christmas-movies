import type { NextRequest } from "next/server";
import { suggestMovies } from "@/lib/posters";

/** Title suggestions for the add dialog: GET /api/suggest?q=home+alo */
export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  const suggestions = query.length < 2 ? [] : await suggestMovies(query);
  // Cache real answers at Vercel's edge for a day; never cache an empty or failed lookup.
  const cache = suggestions.length
    ? "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800"
    : "no-store";
  return Response.json(suggestions, { headers: { "Cache-Control": cache } });
}
