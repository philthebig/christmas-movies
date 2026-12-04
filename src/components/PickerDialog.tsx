"use client";

import { useEffect, useRef, useState } from "react";
import type { MovieCardData } from "@/lib/types";
import { Poster } from "./Poster";

const WRAPS = ["cranberry", "pine", "midnight"] as const;
const SHAKE_MS = 650;

const pickIndex = (length: number, avoid: number) => {
  if (length < 2) return 0;
  let next = avoid;
  while (next === avoid) next = Math.floor(Math.random() * length);
  return next;
};

type Phase = "wrapped" | "shaking" | "open";

/** A present holding a random film not watched yet this year. Mounted only while open. */
type Props = { films: MovieCardData[]; onClose: () => void };

export function PickerDialog({ films, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const timer = useRef<number | undefined>(undefined);
  // The films on offer are fixed when the dialog opens, so a background sync can't swap the gift.
  const [pool] = useState(films);
  const [index, setIndex] = useState(() => Math.floor(Math.random() * films.length));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>("wrapped");

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      window.clearTimeout(timer.current);
      dialog?.close();
    };
  }, []);

  const unwrap = () => {
    if (phase !== "wrapped") return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return setPhase("open");
    setPhase("shaking");
    timer.current = window.setTimeout(() => setPhase("open"), SHAKE_MS);
  };

  const another = () => {
    setIndex((current) => pickIndex(pool.length, current));
    setRound((r) => r + 1);
    setPhase("wrapped");
  };

  const film = pool[index];
  const open = phase === "open";

  return (
    <dialog
      ref={ref}
      className="dialog picker"
      aria-labelledby="picker-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose(); // tap on the backdrop
      }}
    >
      <div className="picker-body">
        <h2 id="picker-title">{open ? "Tonight we watch" : "A present for tonight"}</h2>

        {/* key restarts the wrapping animation for each new present */}
        <div key={round} className={`picker-stage is-${phase} wrap-${WRAPS[round % WRAPS.length]}`}>
          <div className="picker-poster" aria-hidden={!open}>
            {open && <Poster title={film.title} year={film.year} url={film.posterUrl} />}
          </div>

          {open && (
            <span className="picker-sparkles" aria-hidden="true">
              {Array.from({ length: 10 }, (_, i) => (
                <i key={i} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </span>
          )}

          <button
            type="button"
            className="gift"
            onClick={unwrap}
            disabled={phase !== "wrapped"}
            tabIndex={open ? -1 : 0}
            aria-hidden={open}
            aria-label="Unwrap the present"
          >
            <span className="gift-lid">
              <span className="gift-bow" />
            </span>
            <span className="gift-box" />
          </button>
        </div>

        <p className="picker-title" aria-live="polite">
          {open ? film.title : "Tap the present to unwrap it"}
          <small>{open ? film.year : " "}</small>
        </p>
        {open && film.note && <p className="picker-note">{film.note}</p>}

        <div className="dialog-actions">
          {open ? (
            <>
              <button type="button" className="button button-quiet" onClick={another} disabled={pool.length < 2}>
                Another present
              </button>
              <button type="button" className="button button-gold" onClick={onClose}>
                Perfect!
              </button>
            </>
          ) : (
            <>
              <button type="button" className="button button-quiet" onClick={onClose}>
                Not now
              </button>
              <button type="button" className="button button-gold" onClick={unwrap} disabled={phase !== "wrapped"}>
                Unwrap
              </button>
            </>
          )}
        </div>
        <p className="picker-pool">
          Chosen from the {pool.length} {pool.length === 1 ? "film" : "films"} you haven&apos;t watched yet this year
        </p>
      </div>
    </dialog>
  );
}
