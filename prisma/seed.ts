/**
 * `npm run db:seed`            adds any film from seed-data.ts that is missing.
 * `tsx prisma/seed.ts --deploy` (run by Vercel) seeds only an empty list, so films you
 *                              delete on the site never come back after a redeploy.
 * Both then fill in missing covers when TMDB_API_TOKEN is set.
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { findPoster, postersEnabled } from "../src/lib/posters";
import { classics } from "./seed-data";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set. Add it to .env first.");
  const onDeploy = process.argv.includes("--deploy");

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    if (onDeploy && (await prisma.movie.count()) > 0) {
      console.log("The list already has films; not adding the classics again.");
    } else {
      const { count } = await prisma.movie.createMany({ data: classics, skipDuplicates: true });
      console.log(`Added ${count} film(s). ${classics.length - count} were already on the list.`);
    }

    if (postersEnabled()) {
      const missing = await prisma.movie.findMany({ where: { posterUrl: null } });
      let found = 0;
      for (const movie of missing) {
        const posterUrl = await findPoster(movie.title, movie.year);
        if (!posterUrl) {
          console.log(`No cover found for ${movie.title} (${movie.year}).`);
          continue;
        }
        await prisma.movie.update({ where: { id: movie.id }, data: { posterUrl } });
        found++;
      }
      console.log(`Added ${found} of ${missing.length} missing cover(s).`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
