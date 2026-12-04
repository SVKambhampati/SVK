# shreyasvk.com

Two sites live in this repo:

- **`site/`** — the current portfolio (Next.js). Run it with `npm install && npm run dev` inside `site/`.
- **`legacy/`** — the original static site, kept as it was.

## Deploying on Vercel

Each folder is its own Vercel project pointing at this repo, with **Root Directory** set to the folder:

| Project | Root Directory | Framework |
| --- | --- | --- |
| new site | `site` | Next.js |
| old site | `legacy` | Other (static) |
