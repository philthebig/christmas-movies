/**
 * Your classics. Edit this list, then run `npm run db:seed`.
 *
 * The seed only ADDS films that are missing (matched on title + year).
 * It never overwrites or deletes anything, so edits made on the website are safe.
 * `posterUrl` and `note` are optional.
 */
export type SeedMovie = {
  title: string;
  year: number;
  posterUrl?: string;
  note?: string;
};

export const classics: SeedMovie[] = [
  { title: "Home Alone", year: 1990 },
  { title: "Home Alone 2: Lost in New York", year: 1992 },
  { title: "Elf", year: 2003 },
  { title: "The Grinch", year: 2000 },
  { title: "The Polar Express", year: 2004 },
  { title: "National Lampoon's Christmas Vacation", year: 1989 },
  { title: "The Santa Clause", year: 1994 },
  { title: "Love Actually", year: 2003 },
  { title: "Die Hard", year: 1988 },
  { title: "A Christmas Story", year: 1983 },
  { title: "It's a Wonderful Life", year: 1946 },
  { title: "The Holiday", year: 2006 },
  { title: "Klaus", year: 2019 },
  { title: "Miracle on 34th Street", year: 1994 },
  { title: "White Christmas", year: 1954 },
  { title: "A Christmas Carol", year: 2009 },
];
