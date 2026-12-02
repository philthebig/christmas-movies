export type MovieCardData = {
  id: number;
  title: string;
  year: number;
  posterUrl: string | null;
  note: string | null;
  watched: boolean;
};

export type MovieInput = {
  title: string;
  year: string;
  posterUrl: string;
  note: string;
};

export type ActionResult = { ok: true } | { ok: false; error: string };
