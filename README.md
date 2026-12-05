# Guru Vikram · Portfolio

A portfolio that works like a Mac desktop in the browser: windows you can drag, snap and arrange, a dock, a working terminal, Spotlight search (Ctrl+K), Mission Control (F3), a clock panel with your time and India time, and a GitHub app with hand-picked repos. On phones it turns into a home screen with apps.

Built with **Next.js 16**, **React 19**, **TypeScript** and **GSAP**.

## Run it on your computer

```bash
npm install
npm run dev
```

Open http://localhost:3000.

To test the real production build: `npm run build` then `npm start`.

## Change the content

| What | Where |
|---|---|
| Name, role, email, GitHub, LinkedIn, photo, numbers, projects, skills | `data/profile.ts` |
| Repos in the GitHub app | `data/repos.ts` |
| Project screenshots | `public/work/` (the `img` names in `data/profile.ts`) |
| Link preview picture (WhatsApp, LinkedIn, X) | `app/opengraph-image.jpg` (1200×630, keep it under 300 KB for WhatsApp) |
| Tab icon | `app/icon.svg` |

**Photo:** put a square picture at `public/photo.jpg` and set `photo: '/photo.jpg'` in `data/profile.ts`. Without a photo, a "GV" badge is shown.

## Put it online with Vercel (free)

1. Push this folder to a GitHub repo.
2. Go to https://vercel.com/new, sign in with GitHub, and import the repo.
3. Click **Deploy**. Vercel detects Next.js; no settings are needed.

Every push to the main branch deploys again on its own.

**Optional settings** (Vercel → Project → Settings → Environment Variables):

| Name | Why |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Your own domain, for example `https://guruvikram.dev`. Used in the sitemap and link previews. Without it, the Vercel address is used. |
| `GITHUB_TOKEN` | A GitHub token with read-only access to public repos. GitHub limits requests without one; the site still works without it, using saved numbers. |

**Custom domain:** Vercel → Project → Settings → Domains → add your domain and follow the DNS steps.

## How it is built

| File | What it does |
|---|---|
| `app/layout.tsx` | Fonts, page title, description, link preview and SEO settings |
| `app/page.tsx` | The page: loads GitHub data on the server (refreshed every 6 hours), renders the desktop, plus a hidden text copy for screen readers and search engines |
| `lib/shell.ts` | The static desktop markup: wallpaper, menu bar, lock screen |
| `lib/desktop.js` | The desktop engine: window manager, apps, dock, terminal, Spotlight, Mission Control, clock |
| `components/Desktop.tsx` | Starts the engine in the browser |
| `lib/github.ts` | Fetches your GitHub profile and repo stars, with a saved fallback |
| `app/globals.css` | All styles, including 5 looks (wallpapers) |
| `app/sitemap.ts`, `app/robots.ts` | Sitemap and robots.txt for search engines |

Fonts: Inter and JetBrains Mono come from Google Fonts through `next/font`. Big Shoulders Display is hosted in `app/fonts/` under the SIL Open Font License (`app/fonts/OFL.txt`).
