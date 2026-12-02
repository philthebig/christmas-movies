import { z } from "zod";

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => value || null);

export const movieSchema = z.object({
  title: z.string().trim().min(1, "Give the film a title.").max(120, "Keep the title under 120 characters."),
  year: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Enter the release year as four digits.")
    .transform(Number)
    .pipe(z.number().min(1888, "Films start in 1888.").max(2100, "That year is too far ahead.")),
  posterUrl: optionalText(2000, "That poster address is too long.").refine(
    (value) => value === null || /^https?:\/\/\S+$/i.test(value),
    "The poster must be a web address starting with http:// or https://.",
  ),
  note: optionalText(140, "Keep the note under 140 characters."),
});

export const idSchema = z.number().int().positive();
