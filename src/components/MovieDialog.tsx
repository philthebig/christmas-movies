"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { deleteMovie, saveMovie } from "@/app/actions";
import type { MovieSuggestion } from "@/lib/posters";
import type { ActionResult, MovieCardData, MovieInput } from "@/lib/types";

const OFFLINE: ActionResult = { ok: false, error: "Couldn't save. Check your connection and try again." };

/** Add a film (movie = null) or edit one. Mounted only while open. */
type Props = { movie: MovieCardData | null; autoPosters: boolean; onClose: () => void };

export function MovieDialog({ movie, autoPosters, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<MovieInput>({
    title: movie?.title ?? "",
    year: movie ? String(movie.year) : "",
    posterUrl: movie?.posterUrl ?? "",
    note: movie?.note ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [pending, startTransition] = useTransition();
  const [suggestions, setSuggestions] = useState<MovieSuggestion[]>([]);
  const [searchFor, setSearchFor] = useState<string | null>(null); // set only when the person types a title
  const [searching, setSearching] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  // Ask TMDB for matching films a moment after typing stops.
  useEffect(() => {
    if (!autoPosters || searchFor === null) return;
    const query = searchFor.trim();
    if (query.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetch(`/api/suggest?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        setSuggestions(response.ok ? ((await response.json()) as MovieSuggestion[]) : []);
        setActive(-1);
      } catch {
        // aborted by newer typing, or offline: keep typing by hand
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchFor, autoPosters]);

  const pick = (choice: MovieSuggestion) => {
    setForm((current) => ({
      ...current,
      title: choice.title,
      year: String(choice.year),
      posterUrl: choice.posterUrl ?? current.posterUrl,
    }));
    setSearchFor(null);
    setSuggestions([]);
  };

  const listOpen = suggestions.length > 0;

  const run = (action: () => Promise<ActionResult>) => {
    setError(null);
    startTransition(async () => {
      const result = await action().catch(() => OFFLINE);
      if (result.ok) onClose();
      else setError(result.error);
    });
  };

  const field = (name: keyof MovieInput) => ({
    name,
    value: form[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [name]: event.target.value })),
  });

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current && !pending) onClose(); // tap on the backdrop
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          run(() => saveMovie(movie?.id ?? null, form));
        }}
      >
        <h2 id="dialog-title">{movie ? "Edit film" : "Add a film"}</h2>

        <div className="title-field">
          <label>
            <span>
              Title {autoPosters && <small>{searching ? "searching…" : "start typing, then pick"}</small>}
            </span>
            <input
              {...field("title")}
              onChange={(event) => {
                const title = event.target.value;
                setForm((current) => ({ ...current, title }));
                setSearchFor(title);
                if (title.trim().length < 2) setSuggestions([]);
              }}
              onKeyDown={(event) => {
                if (!listOpen) return;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  const step = event.key === "ArrowDown" ? 1 : -1;
                  setActive((i) => (i + step + suggestions.length) % suggestions.length);
                } else if (event.key === "Enter" && active >= 0) {
                  event.preventDefault();
                  pick(suggestions[active]);
                } else if (event.key === "Escape") {
                  event.preventDefault(); // close the list, not the dialog
                  setSuggestions([]);
                }
              }}
              onBlur={() => setTimeout(() => setSuggestions([]), 150)}
              required
              maxLength={120}
              autoComplete="off"
              role="combobox"
              aria-expanded={listOpen}
              aria-controls="title-suggestions"
              aria-autocomplete="list"
              aria-activedescendant={active >= 0 ? `suggestion-${active}` : undefined}
            />
          </label>
          {listOpen && (
            <ul id="title-suggestions" className="suggestions" role="listbox" aria-label="Matching films">
              {suggestions.map((s, i) => (
                <li
                  key={s.id}
                  id={`suggestion-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onPointerDown={(event) => event.preventDefault()} // keep focus in the input
                  onClick={() => pick(s)}
                >
                  {s.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.posterUrl.replace("/w500/", "/w92/")} alt="" loading="lazy" />
                  ) : (
                    <span className="suggestion-blank" aria-hidden>
                      ✦
                    </span>
                  )}
                  <span>
                    {s.title}
                    <small>{s.year}</small>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <label>
          Year
          <input {...field("year")} required inputMode="numeric" pattern="\d{4}" maxLength={4} autoComplete="off" />
        </label>
        <label>
          <span>
            Poster image address <small>optional</small>
          </span>
          <input {...field("posterUrl")} type="url" placeholder={autoPosters ? "Leave empty to find it for you" : "https://…"} autoComplete="off" />
        </label>
        <label>
          <span>
            Note <small>optional</small>
          </span>
          <input {...field("note")} maxLength={140} placeholder="Valérie's favourite" autoComplete="off" />
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="dialog-actions">
          <button type="button" className="button button-quiet" onClick={onClose} disabled={pending}>
            Cancel
          </button>
          <button type="submit" className="button button-gold" disabled={pending}>
            {pending ? "Saving…" : movie ? "Save changes" : "Add film"}
          </button>
        </div>

        {movie && (
          <div className="danger">
            {confirmingDelete ? (
              <>
                <p>Remove “{movie.title}” for good, including its watch history?</p>
                <div className="dialog-actions">
                  <button type="button" className="button button-quiet" onClick={() => setConfirmingDelete(false)} disabled={pending}>
                    Keep it
                  </button>
                  <button type="button" className="button button-danger" onClick={() => run(() => deleteMovie(movie.id))} disabled={pending}>
                    Yes, delete
                  </button>
                </div>
              </>
            ) : (
              <button type="button" className="link-danger" onClick={() => setConfirmingDelete(true)} disabled={pending}>
                Delete film
              </button>
            )}
          </div>
        )}
      </form>
    </dialog>
  );
}
