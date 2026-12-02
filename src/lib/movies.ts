import "server-only";
import { db } from "./db";
import type { MovieCardData } from "./types";

export async function getMovies(season: number): Promise<MovieCardData[]> {
  const movies = await db().movie.findMany({
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: { watches: { where: { season } } },
  });
  return movies.map(({ id, title, year, posterUrl, note, watches }) => ({
    id,
    title,
    year,
    posterUrl,
    note,
    watched: watches.length > 0,
  }));
}
