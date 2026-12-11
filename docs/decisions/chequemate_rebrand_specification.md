# Rebrand Specification: Payday → ChequeMate

> **Objective:** Refactor the application's branding, visual identity, metadata, and documentation from **Payday** to **ChequeMate** while preserving all existing functionality, API contracts, database integrity, and domain terminology.

---

## 1. Brand Identity & Design System

### Naming Conventions
| Context | Old Value | New Value |
| :--- | :--- | :--- |
| **Display Name** | `Payday` | `ChequeMate` |
| **Tagline** | Salary & Income Management App | Strategic Salary, Tax & Income Management |
| **Short Slug** | `payday` | `chequemate` |
| **API Title** | `Payday API` | `ChequeMate API` |
| **CSV Export Prefix** | `payday-` (or existing) | `chequemate-paycheques-` |

> **Important Distinction:** Do **not** blindly find-and-replace the word `payday` everywhere. Preserve domain terms such as **"Next paydays"** (the upcoming deposit widget) and `pay_schedule` / `payday` date logic. Only replace **brand** references.

### Color Palette (Tailwind CSS v4 Tokens)
Update the design tokens in `frontend/src/styles/` to align with the **ChequeMate** coral-and-slate identity while maintaining WCAG AA contrast ratios in both light and dark themes:

```css
@theme {
  /* Brand Primary — Warm Coral */
  --color-brand-50: #FFF3F0;
  --color-brand-100: #FFE2DB;
  --color-brand-400: #F2795E;
  --color-brand-500: #E85D3F; /* Primary CTA, active states, accent */
  --color-brand-600: #D1492C; /* Hover state */
  --color-brand-700: #AE3920; /* Pressed state */

  /* Brand Neutral — Slate Charcoal */
  --color-slate-950: #14191E; /* Dark mode canvas */
  --color-slate-900: #1E252B; /* Dark mode surface / primary text (light) */
  --color-slate-800: #2B343B; /* Logo charcoal / dark mode cards */
  --color-slate-700: #3E4A54; /* Borders (dark) */
  --color-slate-200: #E2E6E9; /* Borders (light) */
  --color-slate-50:  #FAF8F5; /* Warm off-white canvas (light) */

  /* Semantic Accents (Keep distinct from Coral brand) */
  --color-success: #16A34A;   /* ▲ ahead of pace / positive delta */
  --color-warning: #D97706;   /* Tax reserve / caution */
  --color-danger:  #DC2626;   /* ▼ behind pace / destructive actions */
}
```

### Logo & Icon Assets
The **ChequeMate** logo is a geometric **chess knight profile merged with a bold checkmark ribbon** in Warm Coral (`#E85D3F`) and Slate Charcoal (`#2B343B`).

1. **Create a reusable SVG component:** `frontend/src/components/BrandLogo.tsx`
   - Support props: `size?: number`, `showWordmark?: boolean`, `className?: string`.
   - Use crisp geometric `<path>`/`<polygon>` elements (no raster images) so it scales cleanly in the navbar, auth screens, and empty states.
   - Wordmark typography: `Cheque` in `font-semibold` + `Mate` in `font-bold text-brand-500` (tight tracking: `tracking-tight`).
2. **Generate App Icons:**
   - `frontend/src/app/icon.svg` (favicon using the geometric knight+checkmark mark).
   - `frontend/src/app/apple-icon.png` (180×180 on `#FAF8F5` or `#1E252B` background).
   - Update `themeColor` in `layout.tsx` to `#E85D3F` (or `#1E252B` for dark mode).

---

## 2. File-by-File Refactoring Plan

### A. Frontend (`frontend/`)
- **`frontend/package.json`**
  - Update `"name"` to `"chequemate-frontend"` (if currently `payday-frontend` or similar).
- **`frontend/src/app/layout.tsx`**
  - Update Next.js `Metadata`:
    - `title`: `{ default: "ChequeMate", template: "%s | ChequeMate" }`
    - `description`: `"Personal salary and income management built for exact gross-to-net visibility, tax intelligence, pay-yourself-first allocations, and annual goal pacing."`
- **`frontend/src/components/Navbar.tsx`**
  - Replace the existing brand text/icon with `<BrandLogo showWordmark />`.
  - Ensure active navigation tab indicators use the new `--color-brand-500` coral accent.
- **`frontend/src/styles/`**
  - Apply the new Tailwind v4 `@theme` tokens.
  - Audit Chart.js colors (monthly bars, cumulative line, goal pace target line, sparklines) so they harmonize with Coral (`#E85D3F`) and Slate (`#2B343B`).
  - Verify `prefers-reduced-motion` and focus-visible rings use the new brand focus ring color.
- **`frontend/src/features/`**
  - Search for hardcoded `"Payday"` strings in auth pages (login/register), first-run onboarding card, `<dialog>` headers, and footer/about copy; update to `"ChequeMate"`.

### B. Backend (`backend/`)
- **`backend/pyproject.toml`**
  - Update `name` to `"chequemate-backend"` and update `description`.
- **`backend/src/main.py`**
  - Update FastAPI initialization: `FastAPI(title="ChequeMate API", ...)`.
- **`backend/src/paycheques/`**
  - Update CSV export `Content-Disposition` filename in `GET /api/export.csv` to `chequemate-paycheques.csv` (or `chequemate-paycheques-{year}.csv`).
- **`backend/src/auth/`**
  - Review session cookie names and JWT `iss` claims.
  - *Note:* If renaming the session cookie, existing logged-in sessions will be invalidated on next deploy (acceptable for local/staging; note in release notes).
  - If the seeded Demo User has a branded email/name (e.g., `demo@payday.local`), optionally keep it or update it cleanly in the seed script while ensuring `POST /api/auth/demo` continues to work seamlessly.

### C. Docker & Environment (`docker-compose.yml`, `.env*`)
- **Port Variable:** Support `CHEQUEMATE_PORT` with fallback to `PAYDAY_PORT` for backward compatibility:
  ```yaml
  ports:
    - "${CHEQUEMATE_PORT:-${PAYDAY_PORT:-8080}}:3000"
  ```
- **CRITICAL DATA SAFETY RULE:**
  - **DO NOT** rename or remove the existing PostgreSQL Docker volume (`payday-pgdata`) or the read-only `/data` (`payday-data`) volume in `docker-compose.yml`. Renaming a Docker volume creates a brand-new empty database and orphans existing user data.
  - Keep `payday-pgdata` as-is (or mark it `external: true` / document an explicit `pg_dump` migration if a volume rename is ever desired later).

### D. Documentation
- **`README.md`**: Update title (`# ChequeMate — Salary & Income Management App`), intro blurb, and env var docs.
- **`PROJECT_OVERVIEW.md`**, **`AGENTS.md`**, **`CONCEPTS.md`**: Update brand references from `Payday` to `ChequeMate`.

---

## 3. Agent Execution Checklist & Invariants

Before starting, run a codebase-wide case-insensitive search for `payday` to inventory all occurrences and classify each as **Brand (replace)** vs. **Domain/Infra (keep)**.

### Strict Guardrails
1. **No Breaking API Changes:** Do not rename `/api/paycheques`, `/api/sources`, `/api/allocations`, `/api/state`, or any JSON field names.
2. **No Database Migrations:** Do not alter PostgreSQL table names, column names, or Docker volume names.
3. **Preserve Accessibility:** Maintain `<dialog>` accessibility, ARIA live toasts, keyboard shortcuts (`N`), and WCAG AA contrast with the new Coral/Slate palette.

### Required Verification Commands
After completing all edits, run and verify every check passes with zero errors:

```bash
# 1. Backend tests & lint
cd backend
pytest
ruff check .

# 2. Frontend typecheck & production build
cd ../frontend
npm run typecheck
npm run build

# 3. Docker Compose syntax validation
cd ..
docker compose config > /dev/null
```

### Final Deliverable Summary
When finished, report:
1. All modified files grouped by `frontend`, `backend`, `infra`, and `docs`.
2. Any remaining occurrences of `payday` intentionally preserved (e.g., `payday-pgdata`, "Next paydays").
3. Confirmation that `pytest`, `ruff`, `npm run typecheck`, and `npm run build` all passed.