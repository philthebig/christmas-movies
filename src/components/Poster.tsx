"use client";

import { useState } from "react";

const TONES = ["pine", "cranberry", "midnight", "fir", "plum"] as const;

function hash(text: string) {
  let h = 0;
  for (const char of text) h = (h * 31 + char.charCodeAt(0)) >>> 0;
  return h;
}

function Motif({ kind }: { kind: number }) {
  if (kind === 0) {
    // snowflake
    return (
      <svg viewBox="-24 -24 48 48">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path key={angle} transform={`rotate(${angle})`} d="M0 0V-20M0 -12l-5 -5M0 -12l5 -5" />
        ))}
      </svg>
    );
  }
  if (kind === 1) {
    // fir tree
    return (
      <svg viewBox="-24 -24 48 48">
        <path d="M0 -18L-9 -6h4L-13 5h5L-17 15h34L8 5h5L5 -6h4ZM0 15v6" />
      </svg>
    );
  }
  if (kind === 2) {
    // star
    return (
      <svg viewBox="-24 -24 48 48">
        <path d="M0 -21C2 -6 6 -2 21 0C6 2 2 6 0 21C-2 6 -6 2 -21 0C-6 -2 -2 -6 0 -21Z" />
      </svg>
    );
  }
  // bauble
  return (
    <svg viewBox="-24 -24 48 48">
      <circle cx="0" cy="4" r="15" />
      <path d="M-4 -11v-5h8v5M0 -16v-6M-14 0q14 8 28 0" />
    </svg>
  );
}

/** Title card used when there is no poster, or the poster address doesn't load. */
function Placeholder({ title, year }: { title: string; year: number }) {
  const h = hash(`${title}${year}`);
  const longestWord = Math.max(...title.split(/\s+/).map((word) => word.length));
  const size = title.length > 28 || longestWord > 11 ? "long" : title.length > 14 || longestWord > 7 ? "medium" : "short";
  return (
    <div className={`placeholder tone-${TONES[h % TONES.length]}`} aria-hidden="true">
      <Motif kind={(h >>> 3) % 4} />
      <span className={`placeholder-title title-${size}`}>{title}</span>
    </div>
  );
}

export function Poster({ title, year, url }: { title: string; year: number; url: string | null }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (!url || failedUrl === url) return <Placeholder title={title} year={year} />;

  return (
    // Any image host can be pasted in, so a plain <img> is used instead of next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="poster-image"
      src={url}
      alt={`Poster for ${title}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailedUrl(url)}
      // Catches images that failed before the page became interactive.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailedUrl(url);
      }}
    />
  );
}
