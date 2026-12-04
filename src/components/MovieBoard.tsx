"use client";

import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useState, useTransition } from "react";
import { setWatched } from "@/app/actions";
import type { MovieCardData } from "@/lib/types";
import { MovieCard } from "./MovieCard";
import { MovieDialog } from "./MovieDialog";
import { PickerDialog } from "./PickerDialog";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "towatch", label: "To watch" },
  { id: "watched", label: "Watched" },
] as const;

type Filter = (typeof FILTERS)[number]["id"];

const SYNC_EVERY_MS = 20_000;
const STAMP_MS = 1100;

/** Picks up changes made on the other phone: on return to the tab, and every 20s while visible. */
function useSharedListSync() {
  const router = useRouter();
  useEffect(() => {
    const sync = () => {
      if (document.visibilityState === "visible" && navigator.onLine) router.refresh();
    };
    const timer = window.setInterval(sync, SYNC_EVERY_MS);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("online", sync);
    window.addEventListener("pageshow", sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("online", sync);
      window.removeEventListener("pageshow", sync);
    };
  }, [router]);
}

type Props = { movies: MovieCardData[]; season: number; autoPosters: boolean };

export function MovieBoard({ movies, season, autoPosters }: Props) {
  const [shown, applyToggle] = useOptimistic(movies, (current, change: { id: number; watched: boolean }) =>
    current.map((m) => (m.id === change.id ? { ...m, watched: change.watched } : m)),
  );
  const [, startTransition] = useTransition();
  const [filter, setFilter] = useState<Filter>("all");
  // Cards that were just checked or unchecked stay put briefly so the stamp can be seen.
  const [lingering, setLingering] = useState<number[]>([]);
  const [stamped, setStamped] = useState<number[]>([]);
  const [dialog, setDialog] = useState<{ movie: MovieCardData | null } | null>(null);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useSharedListSync();

  const toggle = (id: number, watched: boolean) => {
    setError(null);
    setLingering((ids) => [...ids, id]);
    setStamped((ids) => (watched ? [...ids, id] : ids.filter((x) => x !== id)));
    window.setTimeout(() => {
      setLingering((ids) => ids.filter((x) => x !== id));
      setStamped((ids) => ids.filter((x) => x !== id));
    }, STAMP_MS);

    startTransition(async () => {
      applyToggle({ id, watched });
      const result = await setWatched(id, watched).catch(() => ({
        ok: false as const,
        error: "Couldn't save. Check your connection and try again.",
      }));
      if (!result.ok) setError(result.error);
    });
  };

  const total = shown.length;
  const done = shown.filter((m) => m.watched).length;
  const visible = shown.filter(
    (m) => filter === "all" || lingering.includes(m.id) || m.watched === (filter === "watched"),
  );
  const counts: Record<Filter, number> = {
    all: total,
    towatch: total - done,
    watched: done,
  };

  return (
    <>
      <section className="progress" aria-label={`Progress for ${season}`}>
        <p className="progress-count" aria-live="polite">
          <strong>
            {done} / {total}
          </strong>{" "}
          watched this year
        </p>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
          aria-label="Films watched this year"
        >
          <div className="progress-fill" style={{ width: total ? `${(done / total) * 100}%` : 0 }} />
        </div>
        <p className="progress-season">
          {total > 0 && done === total ? `Every film watched. Merry Christmas!` : `Christmas ${season}`}
        </p>
      </section>

      <div className="toolbar">
        <div className="tabs" role="group" aria-label="Filter films">
          {FILTERS.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label} <span>{counts[id]}</span>
            </button>
          ))}
        </div>
        <div className="toolbar-actions">
          <button
            type="button"
            className="button button-quiet pick"
            onClick={() => setPicking(true)}
            disabled={total === done}
            title={total === done ? "Nothing left to watch this year" : undefined}
          >
            <span aria-hidden="true">🎁</span> Pick for us
          </button>
          <button type="button" className="button button-gold add" onClick={() => setDialog({ movie: null })}>
            Add a film
          </button>
        </div>
      </div>

      {visible.length > 0 ? (
        <ul className="grid">
          {visible.map((movie) => (
            <li key={movie.id}>
              <MovieCard
                movie={movie}
                season={season}
                justStamped={stamped.includes(movie.id)}
                onToggle={(watched) => toggle(movie.id, watched)}
                onEdit={() => setDialog({ movie })}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          {total === 0 ? (
            <>
              <h2>No films yet</h2>
              <p>Add the first one you want to watch together.</p>
            </>
          ) : filter === "watched" ? (
            <>
              <h2>Nothing watched yet</h2>
              <p>Check off a film and it will appear here.</p>
            </>
          ) : (
            <>
              <h2>You watched them all</h2>
              <p>Add another film, or enjoy the quiet.</p>
            </>
          )}
        </div>
      )}

      {error && (
        <div className="toast" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      )}

      {picking && <PickerDialog films={shown.filter((m) => !m.watched)} onClose={() => setPicking(false)} />}
      {dialog && <MovieDialog movie={dialog.movie} autoPosters={autoPosters} onClose={() => setDialog(null)} />}
    </>
  );
}
