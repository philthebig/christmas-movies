"use server";

import { refresh } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { findPoster } from "@/lib/posters";
import { currentSeason } from "@/lib/season";
import type { ActionResult, MovieInput } from "@/lib/types";
import { idSchema, movieSchema } from "@/lib/validation";

const GONE = "That film is no longer on the list.";

function failure(error: unknown): ActionResult {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return { ok: false, error: "That film is already on your list." };
    if (error.code === "P2003" || error.code === "P2025") {
      refresh();
      return { ok: false, error: GONE };
    }
  }
  console.error(error);
  return { ok: false, error: "Couldn't save. Check your connection and try again." };
}

export async function setWatched(movieId: number, watched: boolean): Promise<ActionResult> {
  try {
    const id = idSchema.parse(movieId);
    const season = currentSeason();
    if (watched) {
      await db().watch.createMany({ data: [{ movieId: id, season }], skipDuplicates: true });
    } else {
      await db().watch.deleteMany({ where: { movieId: id, season } });
    }
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Adds a film, or updates it when an id is given. */
export async function saveMovie(id: number | null, input: MovieInput): Promise<ActionResult> {
  const parsed = movieSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  try {
    const { title, year } = parsed.data;
    const data = { ...parsed.data, posterUrl: parsed.data.posterUrl ?? (await findPoster(title, year)) };
    if (id === null) {
      await db().movie.create({ data });
    } else {
      await db().movie.update({ where: { id: idSchema.parse(id) }, data });
    }
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteMovie(movieId: number): Promise<ActionResult> {
  try {
    await db().movie.deleteMany({ where: { id: idSchema.parse(movieId) } });
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
