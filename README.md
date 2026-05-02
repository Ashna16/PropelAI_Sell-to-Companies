# PropelAI

AI-assisted workflow for **analyzing RFPs** and **drafting proposal responses** for startups selling into government and enterprise buyers. Upload or try a demo, get fit scoring, then generate section-level narrative with smart model routing.
<img width="1439" height="813" alt="Screenshot 2026-05-02 at 11 15 29 AM" src="https://github.com/user-attachments/assets/6367fa8c-5959-44cb-aba2-4677c4e3850a" />

## Features

- **RFP intake** — PDF upload, paste, or curated government PDF demos
- **Company profile** — Onboarding and local storage for your pitch data
- **Scoring** — Dimension scores and win-probability style output (TokenRouter)
- **Generation** — Section writers with a “fast” (ChatGPT mini / GPT-4o mini) path vs full-quality routing
- **Analyze dashboard** — Live feed, fit summary, and export-friendly response areas

## Tech stack

- [Next.js](https://nextjs.org/) (App Router), React, TypeScript, Tailwind CSS
- [shadcn/ui](https://ui.shadcn.com/) components
- Server routes under `app/api/*` (parse, score, generate) using **environment-based API keys** only — **never** committed to git

## Getting started

```bash
git clone https://github.com/Ashna16/PropelAI_Sell-to-Companies.git
cd PropelAI_Sell-to-Companies
npm install
```

### Environment variables

**Do not commit real keys.** This repo only ships [`.env.example`](./.env.example) (placeholders). Copy it and fill in locally:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
| -------- | ------- |
| `TOKENROUTER_API_KEY` | TokenRouter API key (required for score + generate) |
| `TOKENROUTER_BASE_URL` | Base URL (default in example; override if your account uses a different host) |
| `TOKENROUTER_LIGHT_GEN_MODEL` / `TOKENROUTER_LOW_MODEL` / `TOKENROUTER_HIGH_MODEL` | Optional model overrides |
| `RUNPOD_API_KEY` | If you wire RunPod for PDF/parse tasks in your deployment |

`.env`, `.env.local`, and other `.env*` files are **gitignored** by design.

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Start production server (after `build`) |
| `npm run lint` | ESLint |

## Project layout (high level)

- `app/page.tsx` — Landing and demo entry
- `app/onboarding/`, `app/upload/`, `app/analyze/` — Main flows
- `app/api/parse-rfp`, `score-rfp`, `generate-response` — Backend integration
- `lib/` — Mock RFP data, company profile, RFP options

## Security

- **Never** push `.env`, `.env.local`, or any file containing API keys
- If a key was ever committed, **rotate** it in the provider dashboard and remove the file from git history
- For production, set secrets in your host (e.g. Vercel / Cloud) as environment variables, not in the repo

## License

Private / all rights reserved unless you add an explicit license.

---

Repository: [github.com/Ashna16/PropelAI_Sell-to-Companies](https://github.com/Ashna16/PropelAI_Sell-to-Companies)
