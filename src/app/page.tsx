import { Suspense } from "react";
import { connection } from "next/server";
import { MovieBoard } from "@/components/MovieBoard";
import { Snow } from "@/components/Snow";
import { StringLights } from "@/components/StringLights";
import { getMovies } from "@/lib/movies";
import { postersEnabled } from "@/lib/posters";
import { currentSeason } from "@/lib/season";

async function Board() {
  await connection(); // always read fresh data, never at build time
  const season = currentSeason();
  const movies = await getMovies(season);
  const autoPosters = postersEnabled();
  return (
    <>
      <MovieBoard movies={movies} season={season} autoPosters={autoPosters} />
      {autoPosters && (
        <footer className="credits">
          {/* TMDB asks apps using its data to show its logo and this notice. */}
          <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://www.themoviedb.org/assets/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg"
              alt="The Movie Database (TMDB)"
              width={92}
            />
          </a>
          <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        </footer>
      )}
    </>
  );
}

export default function Home() {
  return (
    <>
      <Snow />
      <StringLights />
      <main className="page">
        <header className="masthead">
          <h1>Our Christmas Movies</h1>
        </header>
        <Suspense fallback={<p className="loading" role="status">Warming up the projector…</p>}>
          <Board />
        </Suspense>
      </main>
    </>
  );
}
