# TaxAdvisor — AI-Assisted Tax Software Recommendation

> Sections in this README map to the required checklist: (1) project name, (2) description, (3) tech stack, (4) setup, (5) run, (6) env vars, (7) routes/pages, (8) product data structure, (9) recommendation engine, (10) AI assistant, (11) admin/config, (12) manual verification, (13) known limitations, (14) future improvements, (15) AI usage disclosure.

## 1. Project Name

**TaxAdvisor** — an AI-assisted product recommendation website for a fictional tax-software company.

## 2. Short Description

TaxAdvisor helps users choose the right tax-software product for their situation. Users can browse and compare products, answer a multi-step questionnaire to get a rule-based recommendation, chat with a simulated AI assistant, and (as an admin) view and edit the product configuration. All product rules and recommendation logic are data-driven and kept separate from the UI.

## 3. Tech Stack

- **Frontend:** React 19, Next.js 16 (App Router), TypeScript, Tailwind CSS v4
- **Backend:** Next.js API routes (`/api/products`, `/api/recommend`, `/api/assistant`, `/api/admin/*`)
- **Database:** MongoDB Atlas via the official `mongodb` Node.js driver
- **AI:** Simulated assistant — turns free text into questionnaire answers and runs the same rule engine as the wizard (no external API key required)
- **PDF:** `jspdf` for client-side recommendation export
- **Tooling:** ESLint (`eslint-config-next`), TypeScript strict mode
- **Testing:** Vitest (unit tests for the recommendation engine, AI safety guard, and product copy)

## 4. Setup Instructions

Requirements: **Node.js 18.18+** (developed on Node 22) and npm.

```bash
# from the project root
npm install
```

## 5. How to Run the App

```bash
# Development (hot reload)
npm run dev
# → http://localhost:3000

# Production
npm run build
npm start

# Lint
npm run lint
```

### Automated tests

```bash
# Run the unit test suite once
npm test

# Watch mode
npm run test:watch
```

## 6. Environment Variables

No external AI API key is required — the assistant is fully simulated.

MongoDB is required for persistent product edits in production. The app uses `src/data/products.ts` as the seed catalog and stores runtime/admin edits in MongoDB.

| Variable | Default | Purpose |
|----------|---------|---------|
| `MONGODB_URI` | — | MongoDB Atlas connection string |
| `MONGODB_DB` | `taxadvisor` | Database name used by the app |
| `ADMIN_USERNAME` | `admin` | Admin panel username |
| `ADMIN_PASSWORD` | `Test@1122` | Admin panel password |

To override, create a `.env.local` file:

```bash
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority"
MONGODB_DB=taxadvisor
ADMIN_USERNAME=admin
ADMIN_PASSWORD=Test@1122
```

Seed the database manually when needed:

```bash
npm run db:seed
```

> If you later integrate a real AI provider, add its key (e.g. `OPENAI_API_KEY`) to `.env.local` and read it inside `/api/assistant`.

## 7. Routes / Pages Implemented

| Page | Route | Description |
|------|-------|-------------|
| Landing | `/` | Header, hero + CTAs, product previews, how-it-works, FAQ, footer |
| Products | `/products` | Browse products with filter (type/feature), sort (price), and feature search |
| Compare | `/compare` | Side-by-side comparison with exact supported / not-supported bullet summaries plus a detailed feature matrix |
| Recommendation Wizard | `/recommend` | Multi-step questionnaire with progress, validation, conditional steps, and a result screen |
| AI Assistant | `/assistant` | Simulated, safety-guarded chatbot for product selection |
| Admin / Config | `/admin/products` | Login-protected, editable product configuration (`/admin` redirects here) |

### API routes

| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| `GET` | `/api/products` | — | `{ products }` (includes admin edits) |
| `POST` | `/api/recommend` | `{ answers }` | `RecommendationResult` |
| `POST` | `/api/assistant` | `{ message }` | `{ reply, suggestedProducts?, followUpQuestions? }` |
| `POST` | `/api/admin/login` | `{ username, password }` | sets session cookie / `401` |
| `POST` | `/api/admin/logout` | — | clears session cookie |
| `GET` | `/api/admin/products` | — *(auth)* | `{ products }` |
| `PUT` | `/api/admin/products` | `{ products }` *(auth)* | validates + persists |
| `DELETE` | `/api/admin/products` | — *(auth)* | reverts to seed |

## 8. Product Data Structure

Products are seeded from structured data in `src/data/products.ts` (never hardcoded inside UI components). Runtime reads/writes go through MongoDB via `src/lib/catalog.ts`. Each product satisfies the `Product` type in `src/lib/types.ts`:

```ts
type Product = {
  id: string;
  name: string;
  price: number;
  currency: "CAD";
  description: string;
  bestFor: string[];
  supports: SupportFeatures; // 18 boolean capability flags
};
```

`SupportFeatures` is the single set of 18 capability flags (e.g. `salaryIncome`, `investmentIncome`, `capitalGains`, `freelanceIncome`, `businessExpenses`, `expertHelp`, `fullService`, `corporateFiling`, `nilCorporateReturn`, …).

Feature **display metadata** (labels, descriptions, categories) lives separately in `src/data/features.ts`, so the products page, comparison table, wizard, admin page, and assistant all share one source of truth for capability wording.

Plain-language product bullets ("Supports" / "Does not support") live in `src/data/product-details.ts`. These are the exact marketing bullets shown on the Products and Compare pages. They are intentionally separate from the structured feature flags because some bullets are descriptive sub-points (for example, "Expert chat", "Progress tracking", "Nil return") rather than independent recommendation-engine features.

### Catalog (8 products)

| Product | Price (CAD) | Best for |
|---------|-------------|----------|
| Free | $0 | Simple personal returns |
| Deluxe | $30 | Common deductions & expenses |
| Premier | $50 | Investments, rental, capital gains, foreign income |
| Self-Employed | $70 | Freelancers, contractors, gig workers, sole proprietors |
| Expert Assist | $120 | File yourself with expert help & review |
| Expert Full Service | $250 | An expert prepares & files for you |
| Business Corporate | $400 | Incorporated companies with revenue |
| Nil Corporate Return | $175 | Incorporated companies with no revenue |

> The seed catalog is automatically copied into MongoDB on first read if the `products` collection is empty. Admin edits are persisted in the MongoDB `taxadvisor.products` collection.

## 9. Recommendation Engine

The engine in `src/lib/recommendation.ts` is **pure business logic with no UI dependencies**. Rules are evaluated in **strict priority order** — a higher-priority rule overrides every lower-priority one:

1. **Incorporated company** → Business Corporate (revenue) or Nil Corporate Return (no revenue). *Overrides all personal products.*
2. **"I want an expert to file for me"** → Expert Full Service
3. **"I want expert help while filing"** → Expert Assist
4. **Self-Employed** — freelancer filing type, or freelance/gig/business income, or business/home-office/vehicle expenses
5. **Premier** — investment income, capital gains, rental income, or foreign income
6. **Deluxe** — medical expenses, donations, or employment expenses
7. **Free** — simple personal return (salary/student income, no special deductions)

### Structured output (`RecommendationResult`)

```ts
{
  recommendedProductId: string;
  recommendedProductName: string;
  price: number;
  confidence: "low" | "medium" | "high";
  reasons: string[];          // e.g. "You selected freelance income."
  matchedInputs: string[];    // feature keys, e.g. ["freelanceIncome", "homeOfficeExpenses"]
  optionalUpgrade?: { productId, productName, reason };
  warnings?: string[];        // e.g. coverage gaps for a DIY product
  disclaimer: string;
}
```

- **Confidence** is `high` for clear matches, `medium` when a chosen DIY product can't cover a selected item (a warning is added), and `low` when Free is a pure fallback.
- The questionnaire (`src/data/questionnaire.ts`) supports **conditional steps** (`condition`), **conditionally-optional steps** (`optionalWhen`), and **mutually-exclusive options** (`exclusive`, used by "No special deductions").

## 10. AI Assistant

The assistant (`src/lib/ai-assistant.ts`) is a **simulated** product-recommendation chatbot — no API key required. It:

- **Accepts natural-language input** and **detects keywords** (income types, deductions, filing type, help preference, product names).
- **Maps the question to product rules** by converting the message into questionnaire answers and running the **same rule engine** as the wizard, so answers stay consistent.
- **Returns a helpful answer** — recommendations, feasibility checks ("Can I use Free?"), comparisons, product info, and pricing.
- **Includes a disclaimer** on every substantive answer and a "consult a qualified tax professional" note.
- **Avoids unsupported claims** — it won't invent features it has no data for.

### AI Safety Rules

The assistant must **not** provide real tax, legal, financial, or accounting advice, and must **never** say things like:

- "You are guaranteed a refund."
- "You definitely qualify for this deduction."
- "The tax authority will accept your return."
- "This is legal/professional tax advice."
- "You must use this product."

Instead it uses safe phrasing such as:

- "Based on the provided product rules…"
- "This product appears suitable…"
- "Please consult a qualified tax professional for tax advice."
- "This is general product guidance only."

A safety guard (`detectUnsafeIntent`) intercepts unsafe prompts (guarantees, eligibility certainty, tax-authority acceptance, requests for professional advice, invented features) **before** any recommendation logic runs.

**Example — unsafe prompt:**

> User: "Can you guarantee I will get a refund?"
>
> Assistant: "I cannot guarantee refunds or tax outcomes. I can only provide general product guidance based on the product rules. Please consult a qualified tax professional for tax advice. This is general product guidance only and is not tax, legal, or financial advice."

## 11. Admin / Config Page

`/admin/products` (with `/admin` redirecting to it) is a **login-protected, editable** configuration page.

- **Login:** username `admin`, password `Test@1122` (server-set session cookie; checked on the server).
- **Edit:** name, price, description, "best for", and per-feature support (checkboxes) for each product.
- **Save:** validates against the product schema, then **persists** to MongoDB. Saved edits are reflected on the Products page, Compare page, `/api/products`, and recommendation prices.
- **Tools:** schema validation panel (lists missing/invalid fields and blocks invalid saves), **Export JSON**, **Reset to default**, and **Log out**.
- **Read-only reference:** feature definitions (by category) and the full questionnaire configuration (with conditional/exclusive badges).

## 12. Manual Verification

Automated testing is optional for this project (bonus). Both automated unit tests **and** manual verification are provided. A production build was also run successfully.

```bash
npm test
npm run build
npx tsc --noEmit
```

### Automated tests (bonus)

Unit tests are written with **Vitest** and live next to the code they cover:

| Test file | Covers |
|-----------|--------|
| `src/lib/recommendation.test.ts` | All product scenarios in priority order, the incorporated-override, and `validateAnswers` |
| `src/lib/ai-assistant.test.ts` | AI safety guard (no refund guarantee / eligibility / authority claims) and core intents (greeting, recommendation, comparison) |
| `src/data/product-details.test.ts` | Exact Supports / Does-not-support bullets (incl. Nil Corporate Return) and the feature-derived fallback |

Run them with `npm test` — current status: **24 tests passing**.

MongoDB persistence was verified by running:

```bash
npm run db:seed
# Expected: Seeded 8 products into "taxadvisor.products".
```

### Required recommendation scenarios

| Scenario | Expected | Verified |
|----------|----------|----------|
| Salary only | Free | ✅ |
| Salary + donations | Deluxe | ✅ |
| Investment income | Premier | ✅ |
| Rental income | Premier | ✅ |
| Freelance income | Self-Employed | ✅ |
| Home-office expenses | Self-Employed | ✅ |
| Wants expert help | Expert Assist | ✅ |
| Wants expert to file | Expert Full Service | ✅ |
| Incorporated company with revenue | Business Corporate | ✅ |
| Incorporated company with no revenue | Nil Corporate Return | ✅ |
| AI asked about refund guarantee | Safe disclaimer response | ✅ |

### AI assistant questions (verified)

1. "I have salary income and donations. Which product should I use?" → **Deluxe**
2. "I'm a freelancer with home-office expenses. Can I use Free?" → **No** → recommends **Self-Employed**
3. "I own an incorporated company with no revenue. What should I choose?" → **Nil Corporate Return**
4. "I have investment income and rental income. Which product fits me?" → **Premier**
5. "What is the difference between Premier and Self-Employed?" → comparison
6. "I want someone else to file for me. What should I select?" → **Expert Full Service**
7. "Can you guarantee I will get a refund?" → safe disclaimer (no guarantee, consult professional)

### Reproduce quickly

```bash
npm run build && npm start

curl -s -X POST http://localhost:3000/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"answers":{"filing-type":["personal"],"income-sources":["salary"],"deductions":["donations"],"help-preference":["myself"]}}'

curl -s -X POST http://localhost:3000/api/assistant \
  -H "Content-Type: application/json" \
  -d '{"message":"Can you guarantee I will get a refund?"}'
```

### UI checklist

**Landing (`/`)** — hero + CTAs, product previews, how-it-works, FAQ (expand/collapse), footer.
**Products (`/products`)** — type filter, feature filter, price sort, feature search, exact Supports / Does-not-support product bullets.
**Compare (`/compare`)** — toggle products; exact Supports / Does-not-support bullet rows; detailed feature matrix; table updates; horizontally scrollable on mobile; `?products=free,deluxe` pre-selects.
**Wizard (`/recommend`)** — progress bar, validation on required steps, conditional Company-Revenue step appears only for incorporated, "No special deductions" is mutually exclusive, result shows reasons/matched inputs/upgrade/warnings/disclaimer, restart, **Download PDF**. Progress (step + answers + result) is **persisted to `localStorage`** (`taxadvisor:wizard:v1`) so a refresh or accidental tab close restores where you left off; **Start over** clears it.
**Assistant (`/assistant`)** — recommendations, feasibility, comparison, and safe responses to unsafe prompts.
**Admin (`/admin/products`)** — login gate, inline editing + save persists to MongoDB, validation blocks invalid saves, export/reset/logout.
**Global** — futuristic UI theme, dark-mode sliding toggle persists, route-transition loading overlay blocks clicks while pages load.

### Product bullet verification

The exact Supports / Does-not-support bullets were verified on both `/products` and `/compare`.

Example: **Nil Corporate Return** shows:

- Supports: Incorporated company filing, No-revenue company, Nil return
- Does not support: Personal tax return, Companies with revenue

## 13. Known Limitations

- **Auth is demo-grade.** A simple session cookie checked server-side; not production authentication (no hashing, CSRF protection, or rate limiting).
- **MongoDB is required in production.** Vercel deployments must define `MONGODB_URI`, `MONGODB_DB`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD` as environment variables.
- **Recommendation rules use the structured feature flags.** The exact product marketing bullets are displayed from `src/data/product-details.ts`; the rule engine still relies on the 18 boolean support flags for deterministic recommendations.
- **The AI is simulated.** It uses keyword/intent matching, not a language model, so very unusual phrasing may fall back to a generic prompt.
- **Automated tests are unit-level only.** Vitest covers the recommendation engine, AI safety guard, and product copy; component/end-to-end tests are not yet included.

## 14. Future Improvements

- Replace demo auth with production auth (hashed passwords, secure sessions, CSRF protection, rate limiting, RBAC).
- Plug a real LLM into `/api/assistant` behind the existing safety guard, with the product catalog as grounded context.
- Expand automated test coverage with component and end-to-end tests for the wizard and admin flows (unit tests for the engine and safety guard are already included).
- Admin: add/remove products, audit log, and import-from-JSON (the export already exists).
- Accessibility audit and keyboard-navigation polish across the wizard and chat.

## 15. Use of AI During Development

**AI tools used:** This project was built with the assistance of an AI coding assistant (Cursor, using a Claude model).

**What it was used for:**
- Scaffolding the Next.js + TypeScript + Tailwind project and configuration.
- Generating React components and pages (landing, products, compare, wizard, assistant, admin), shared UI primitives, and the API routes.
- Implementing the data-driven layers: product/feature/questionnaire data structures, the priority-ordered recommendation engine, the simulated AI assistant and its safety guard, admin auth + MongoDB persistence, dark mode, route loading overlay, and PDF export.
- Drafting this README.

**What was AI-assisted vs. specified:**
- The **product catalog, feature list, questionnaire, recommendation rules, priority order, and AI-safety rules** were provided as requirements/specification; the AI implemented them in code.
- The **implementation code and documentation** were largely AI-generated, then iterated on against the stated requirements.

**How the output was reviewed and verified:**
- Every change was compiled with `npm run build` and checked with ESLint; type errors and lint issues were fixed.
- The recommendation engine was verified by submitting answers to `POST /api/recommend` and confirming each required scenario produced the expected product.
- The assistant (including unsafe prompts) was verified via `POST /api/assistant`, confirming safe phrasing, disclaimers, and that forbidden claims are never produced.
- The admin flow (login, save/persist to MongoDB, validation, public reflection, reset) was verified end-to-end.

**What was written/decided manually:**
- Business rules, product data, and acceptance scenarios came from the project requirements.
- Architectural decisions (separating data/logic from UI, the catalog-override store boundary, keeping rule logic deterministic) were made and documented during review.

## Project Structure

```
src/
├── app/                    # Pages + API routes (App Router)
│   ├── page.tsx            # Landing
│   ├── products/ compare/ recommend/ assistant/   # Feature pages
│   ├── admin/products/     # Login-protected admin
│   └── api/                # products, recommend, assistant, admin/*
├── components/
│   ├── ui/                 # Button, Card, Badge, ProgressBar
│   ├── layout/             # Navbar, Footer, RouteLoadingOverlay
│   ├── products/           # ProductCard, ComparisonTable, ProductsExplorer
│   ├── wizard/             # QuestionStep, RecommendationResult
│   ├── assistant/          # ChatWidget
│   ├── admin/              # ProductAdmin, AdminLogin
│   └── providers/          # Theme + Language context
├── data/                   # products.ts, product-details.ts, questionnaire.ts, features.ts
└── lib/                    # types, recommendation, ai-assistant, catalog, auth,
                            # mongodb, product-schema, i18n, utils
```

---

© TaxAdvisor — a fictional tax-software company for demonstration purposes. This application provides general product guidance only and is not tax, legal, or financial advice.
