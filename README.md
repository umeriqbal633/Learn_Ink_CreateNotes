# LearnInk

> Turn any AI conversation into exam-ready study notes in one click.

LearnInk is a browser extension + web platform that converts ChatGPT, Claude, Gemini, Perplexity, and Grok conversations into beautifully organized study notes, flashcards, quizzes, and handwritten-style PDFs.

---

## Monorepo Structure

```
learnink/
├── apps/
│   ├── web/          # Next.js 15 web application
│   └── extension/    # Chrome/Edge Manifest V3 extension
├── packages/
│   └── shared/       # Shared TypeScript types and utilities
├── supabase-schema.sql
├── turbo.json
└── pnpm-workspace.yaml
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | >= 20 |
| pnpm | >= 9 |
| A Supabase project | — |
| OpenAI API key | — |
| Stripe account | — |

---

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/your-org/learnink
cd learnink
pnpm install
```

### 2. Configure environment

```bash
cp apps/web/.env.local.example apps/web/.env.local
# Fill in your keys in apps/web/.env.local
```

Required variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OPENAI_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Set up the database

1. Go to your [Supabase dashboard](https://app.supabase.com)
2. Open the SQL editor
3. Copy and paste the contents of `supabase-schema.sql`
4. Run it

### 4. Start development

```bash
# Start everything (web + watch extension build)
pnpm dev

# Or individually:
pnpm --filter @learnink/web dev
pnpm --filter @learnink/extension dev
```

The web app runs at [http://localhost:3000](http://localhost:3000).

---

## Browser Extension (Development)

1. Build the extension:
   ```bash
   pnpm --filter @learnink/extension build
   ```
2. Open Chrome/Edge → `Extensions` → Enable **Developer mode**
3. Click **Load unpacked** → select `apps/extension/dist/`
4. Navigate to chatgpt.com, claude.ai, etc. — the floating button appears

---

## Project Phases

| Phase | Status | Description |
|-------|--------|-------------|
| 1 | ✅ Complete | Monorepo scaffold, landing page, extension skeleton |
| 2 | 🔜 Next | Authentication (Supabase Auth), dashboard, notes library |
| 3 | 🔜 | AI generation pipeline (OpenAI), note/flashcard/quiz output |
| 4 | 🔜 | PDF generation (Puppeteer), handwritten style |
| 5 | 🔜 | Stripe billing integration |
| 6 | 🔜 | Production hardening, rate limiting, monitoring |

---

## Tech Stack

**Web App**
- [Next.js 15](https://nextjs.org/) with App Router
- [TypeScript](https://typescriptlang.org/) (strict)
- [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- [Supabase](https://supabase.com/) — Auth, PostgreSQL, Storage

**Browser Extension**
- Manifest V3
- TypeScript + React
- Vite build system

**AI & Rendering**
- OpenAI GPT-4o (note generation)
- Puppeteer (PDF rendering)
- KaTeX (math formulas)
- Mermaid (diagrams)

**Payments**
- [Stripe](https://stripe.com/) — subscriptions

---

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start all apps in development mode |
| `pnpm build` | Build all apps |
| `pnpm lint` | Lint all packages |
| `pnpm check-types` | TypeScript type checking |
| `pnpm format` | Format all files with Prettier |

---

## License

MIT
