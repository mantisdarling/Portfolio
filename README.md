# Mantis Dave · MANTISDARLING

[Portfolio](https://www.mantisdarling.in/) · [Research](https://www.mantisdarling.in/research) · [Selected work](https://www.mantisdarling.in/work) · [CV](https://www.mantisdarling.in/cv)

Find Mantis Dave on [ORCID](https://orcid.org/0009-0004-6916-3526), [GitHub](https://github.com/mantisdarling) and [LinkedIn](https://www.linkedin.com/in/mantisdarling/).

A Swiss-editorial full-stack engineering portfolio inspired by `tour-kyrgyzstan.com`, built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Drizzle ORM (Postgres)**, **Upstash Redis**, and **Upstash QStash**.

## Quick Start

```bash
npm install
cp .env.example .env.local   # optional for local UI dev
npm run dev
```

All external backend services (`DATABASE_URL`, Redis, QStash, Resend) gracefully fall back in local development so you can explore the full UI and contact flow right away, then plug in production keys when deploying to Vercel.

## Practical Backend Patterns Included

- **Validation & Security:** Zod schemas, honeypot spam trap, CSP & security headers in `next.config.ts`.
- **Rate Limiting & Idempotency:** Upstash Redis sliding window (`5 req / 10 min / IP`) + UUID `Idempotency-Key` in `POST /api/contact`.
- **Async Queue & Webhooks:** Upstash QStash background dispatch → `POST /api/webhooks/qstash` verified with **HMAC-SHA256** (`crypto.timingSafeEqual`) and replay-window protection.
- **Resilience:** `fetchWithRetry` (`AbortController` timeouts + exponential backoff with jitter on `429`/`5xx`).
- **Database:** Serverless Neon Postgres HTTP pooler + Drizzle schema with unique and composite B-tree indexes.
- **Quality & CI:** Vitest unit tests + GitHub Actions workflow (`.github/workflows/ci.yml`).

## Customizing Content

Edit `src/data/portfolio.ts` to replace placeholder name, bio, projects, capabilities, testimonials, FAQ items, and gallery entries.

## Commands

```bash
npm run dev        # Start local dev server
npx tsc --noEmit   # Type check
npm run lint       # ESLint check
npx vitest run     # Run unit tests
npm run build      # Production build
```
