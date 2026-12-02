"use client";

import type { MovieCardData } from "@/lib/types";
import { Poster } from "./Poster";

type Props = {
  movie: MovieCardData;
  season: number;
  justStamped: boolean;
  onToggle: (watched: boolean) => void;
  onEdit: () => void;
};

export function MovieCard({ movie, season, justStamped, onToggle, onEdit }: Props) {
  const { title, year, note, posterUrl, watched } = movie;
  return (
    <article className={`card${watched ? " is-watched" : ""}${justStamped ? " just-stamped" : ""}`}>
      <div className="poster">
        <Poster title={title} year={year} url={posterUrl} />
        {watched && (
          <>
            <span className="ribbon" aria-hidden="true">
              Watched
            </span>
            <span className="seal" aria-hidden="true">
              <svg viewBox="0 0 48 48">
                <path d="M13 25l8 8 15-17" />
              </svg>
            </span>
          </>
        )}
        <button type="button" className="edit" onClick={onEdit} aria-label={`Edit ${title}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4" />
          </svg>
        </button>
      </div>
      <div className="card-body">
        <h2>{title}</h2>
        <p className="year">{year}</p>
        {note && <p className="note">{note}</p>}
      </div>
      <label className="watched-toggle">
        <input
          type="checkbox"
          checked={watched}
          onChange={(event) => onToggle(event.target.checked)}
          aria-label={`Watched ${title} in ${season}`}
        />
        <span>Watched</span>
      </label>
    </article>
  );
}
