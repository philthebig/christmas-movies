# Our Christmas Movies

A shared Christmas film list. Next.js (App Router), TypeScript, Tailwind, Prisma and PostgreSQL (Neon).
The list is permanent; the "Watched" checks belong to a year, so each January starts fresh.

You need Node.js 20.19 or newer (22 LTS is a good choice).

## 1. Create the Neon database

1. Sign up at https://neon.com and choose **New project**.
2. Name it `christmas-movies`. For the region, pick **AWS US East (N. Virginia)**, close to Vercel's default.
3. On the project dashboard click **Connect**. Copy two connection strings:
   - with **Connection pooling ON** (the host contains `-pooler`)
   - with **Connection pooling OFF**

## 2. Set DATABASE_URL

In the project folder:

```bash
cp .env.example .env        # Windows PowerShell: copy .env.example .env
```

Edit `.env`:

- `DATABASE_URL` = the **pooled** string
- `DIRECT_URL` = the **non-pooled** string (used only to create or change tables)

Never commit `.env`; it contains your database password.

## 3. Create the tables and add the classics

```bash
npm install
npm run db:deploy     # creates the tables
npm run db:seed       # adds the 16 classics
npm run dev           # http://localhost:3000
```

A warning about SSL modes from the `pg` library can appear. It is harmless.

## 4. Deploy to Vercel

From the project folder (no GitHub needed):

```bash
npx vercel login
npx vercel link                              # choose: create a new project
npx vercel env add DATABASE_URL production   # paste the POOLED string
npx vercel env add DIRECT_URL production     # paste the NON-pooled string
npx vercel --prod
```

The last command prints your site's address. Open it on both phones.

- iPhone: Share, then **Add to Home Screen**. Android: menu, then **Add to Home screen**.
- Optional: `npx vercel env add APP_TIMEZONE production` (default `America/Toronto`) sets when the new year starts.
- After changing an environment variable, run `npx vercel --prod` again.

**Prefer GitHub?** Push the folder to a private repository, import it at https://vercel.com/new,
add `DATABASE_URL` under Environment Variables, and deploy. Every push then redeploys.

## Cover images

Covers can be found automatically through TMDB (free for non-commercial use):

1. Create an account at https://www.themoviedb.org, then open **Settings > API** and request a key.
2. Copy the **API Read Access Token**.
3. In Vercel: project **Settings > Environment Variables**, add `TMDB_API_TOKEN`, then redeploy.

On each deploy, films without a cover get one. Films you add with the poster field empty get one
too. A pasted address always wins. If nothing matches the title and year, the festive title card stays.

## Deploying from the Vercel dashboard instead

Import the repository, then add Neon under **Storage** and connect it to the project (this sets
`DATABASE_URL` for you), then deploy. The `vercel-build` script creates the tables and, only if the
list is empty, adds the classics. Steps 1 to 3 above are then not needed.

## Who can see it

There are no accounts, as requested. **Anyone who has the address can view and edit the list.**
The site asks search engines not to index it, but share the link only with each other.

## Editing the classics

Change `prisma/seed-data.ts`, then run `npm run db:seed`. It only adds missing films (matched on
title and year). It never overwrites or removes anything. So:

- to rename or remove a film already on the site, use the pencil button on its card;
- a classic you deleted on the site comes back if you seed again while it is still in the file.

## Good to know

- **Posters:** paste a direct image address (often ending in `.jpg` or `.png`). Some sites block use
  of their images elsewhere; the card then shows the festive title design instead.
- **Sync:** changes from the other phone appear when you return to the page, or within about 20 seconds.
- **First visit after a quiet spell** may take a few seconds while a free Neon database wakes up.
- **History:** past years' checks stay in the database (`npm run db:studio` to look).
- **Changing the data model:** edit `prisma/schema.prisma`, run `npx prisma migrate dev --name what_changed`,
  then `npm run db:deploy` against Neon before deploying.

## Where things live

| Path | What |
| --- | --- |
| `prisma/seed-data.ts` | Your list of classics |
| `prisma/schema.prisma` | Database tables |
| `src/app/actions.ts` | Add, edit, delete, check off |
| `src/app/globals.css` | Colours and styling |
| `src/components/` | Cards, dialog, snow, lights |
