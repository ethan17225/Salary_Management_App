---
version: alpha
name: ChequeMate Warm Editorial Ledger
description: Personal salary, tax reserve, and pay-yourself-first allocation management system built on @astryxdesign/core with warm archival neutrals and Warm Coral accents.
---

# ChequeMate Design System

## Overview

ChequeMate is an editorial personal-ledger application inspired by crisp financial statements and warm archival paper. Built on `@astryxdesign/core` (`ledger` theme), it pairs high-contrast ink typography (`Inter` and `DM Mono` with `tabular-nums`) against a 60-30-10 neutral-dominant palette: warm paper and deep charcoal surfaces hold 90% of the viewport, while Warm Coral (`#C94629`) is reserved strictly for primary actions, active navigation focus, and hero pacing highlights.

The Overview page (`/`) is under a **strict layout freeze**: its grid structure, spacing, column counts, and component hierarchy remain untouched, receiving only semantic token alignment and subtle micro-interactions. All other Core and Auth pages share its calm card density, 1px hairline borders, and zero-clutter hierarchy.

## Colors

ChequeMate enforces a **60-30-10 neutral-dominant** distribution across Light and Dark modes, with all foreground/background pairs verified to meet WCAG 2.2 AA (`>= 4.5:1` body text, `>= 3.0:1` UI borders and graphical fills).

| Semantic Role | Light Mode | Dark Mode | Purpose |
|---|---|---|---|
| `--surface-0` (60%) | `#F7F4EF` | `#121417` | Page canvas and app shell backdrop |
| `--surface-1` (30%) | `#FFFFFF` | `#1A1E23` | Primary cards, ledger tables, auth panels |
| `--surface-2` | `#EFEAE2` | `#242A32` | Muted wells, table footers, inset stats |
| `--surface-popover` | `#FFFFFF` | `#242A32` | Modals, dialogs, dropdowns (steps above cards in dark mode) |
| `--text-primary` | `#1C1917` | `#F4F1EC` | Headings, monetary totals, primary copy (`14.87:1–17.49:1` on cards) |
| `--text-muted` | `#57534E` | `#A3A9B2` | Captions, axis labels, metadata (`7.08:1–7.63:1` on cards) |
| `--border` | `#CFC7BC` | `#363E47` | Input outlines, emphasized dividers |
| `--border-subtle` | `#E6DFD5` | `#282F37` | Card frames, ledger row rules |
| `--border-strong` | `#8A8175` | `#6E7784` | High-contrast focus/control outlines (`>= 3.70:1`) |
| `--accent` (10%) | `#C94629` | `#C94629` | Primary CTA fill (`4.78:1` with `#FFFFFF`) |
| `--accent-hover` | `#B03A1F` | `#B03A1F` | Hover/active fill (`6.05:1` with `#FFFFFF`) |
| `--accent-text` | `#B83B20` | `#F5886E` | Inline accent links and positive trend callouts (`>= 4.76:1`) |
| `--accent-soft` | `#FDF0EC` | `#34201B` | Selected chip tint, comparison highlights |
| `--on-accent` | `#FFFFFF` | `#FFFFFF` | Label text on primary accent fill |
| `--success` / `--success-soft` | `#166534` / `#ECFDF3` | `#4ADE80` / `#162A1F` | Positive deltas, reconciled status (`>= 6.76:1`) |
| `--warning` / `--warning-soft` | `#9A4B07` / `#FEF6E7` | `#FBBF24` / `#2E2414` | Tax reserve due, partial imports (`>= 5.78:1`) |
| `--destructive` / `--destructive-soft` | `#B91C1C` / `#FEF2F2` | `#F87171` / `#311B1D` | Delete actions, validation errors, failed jobs (`>= 5.82:1`) |

```yaml
colors:
  primary: "#C94629"
  accentHover: "#B03A1F"
  onAccent: "#FFFFFF"
  light:
    surface0: "#F7F4EF"
    surface1: "#FFFFFF"
    surface2: "#EFEAE2"
    surfacePopover: "#FFFFFF"
    textPrimary: "#1C1917"
    textMuted: "#57534E"
    border: "#CFC7BC"
    borderSubtle: "#E6DFD5"
    borderStrong: "#8A8175"
    accentText: "#B83B20"
    accentSoft: "#FDF0EC"
    success: "#166534"
    successSoft: "#ECFDF3"
    warning: "#9A4B07"
    warningSoft: "#FEF6E7"
    destructive: "#B91C1C"
    destructiveSoft: "#FEF2F2"
  dark:
    surface0: "#121417"
    surface1: "#1A1E23"
    surface2: "#242A32"
    surfacePopover: "#242A32"
    textPrimary: "#F4F1EC"
    textMuted: "#A3A9B2"
    border: "#363E47"
    borderSubtle: "#282F37"
    borderStrong: "#6E7784"
    accentText: "#F5886E"
    accentSoft: "#34201B"
    success: "#4ADE80"
    successSoft: "#162A1F"
    warning: "#FBBF24"
    warningSoft: "#2E2414"
    destructive: "#F87171"
    destructiveSoft: "#311B1D"
```

## Typography

`Inter` drives all UI copy and headings; `DM Mono` handles exact technical/hash/JSON outputs. Every currency figure, percentage, date column, and delta badge uses `font-variant-numeric: tabular-nums` (`.num` utility) so columns align vertically across rows and animated counters never jitter.

```yaml
typography:
  heroTotal:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.025em
    fontFeature: '"tnum" 1, "cv11" 1'
  heading1:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: -0.015em
  heading2:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: -0.01em
  heading3:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.41
  body:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
  mono:
    fontFamily: DM Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: '"tnum" 1'
```

## Layout & Spacing

ChequeMate uses a responsive 4px-base rhythm anchored by `@astryxdesign/core` layout primitives (`VStack`, `HStack`, `Card`). On the Overview page (`/`), grid tracks, gaps, and padding are frozen; on secondary Core and Auth pages, sections breathe with consistent `24px` vertical cadence, `18px–24px` card padding, and `12px–16px` control gaps.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 18px
  xl: 24px
  2xl: 32px
```

## Elevation & Depth

Surface contrast replaces heavy drop shadows. In Light Mode, crisp `#FFFFFF` cards (`surface-1`) lift off the `#F7F4EF` canvas (`surface-0`) via `1px` `--border-subtle` hairlines, while inset wells drop to `--surface-2` (`#EFEAE2`). In Dark Mode, elevation steps upward in lightness (`#121417` → `#1A1E23` → `#242A32`) so cards, inset panels, and elevated popovers/dialogs never blend into the background.

## Shapes

Rounded corners follow Astryx's restrained ledger geometry: `10px` on inputs/buttons, `14px` on cards and dialogs, and `9999px` pill geometry on filter chips and status badges.

```yaml
rounded:
  sm: 6px
  md: 10px
  lg: 14px
  full: 9999px
```

## Motion & Micro-interactions

Motion is tactile, brief, and strictly GPU-composited (`transform` and `opacity` only). UI transitions stay within `200ms–300ms` using `cubic-bezier(0.23, 1, 0.32, 1)`. Modals and drawers use Framer Motion `AnimatePresence` wrapped in `<MotionConfig reducedMotion="user">`, honoring `prefers-reduced-motion` across both CSS and JS animations. Overview animations remain non-layout-shifting so geometry stays identical.

```yaml
motion:
  press:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  dialogEnter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  tabIndicator:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  highlightSweep:
    duration: 280ms
    delay: 120ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
```

## Voice & Content Strategy

Copy is direct, plain-spoken, and specific to personal payroll: use "Net pay", "Tax reserve", "Sources", and "Log paycheque" instead of vague fintech jargon. Error and empty states tell the user exactly what happened and provide one clear next action.

## Components

ChequeMate uses `@astryxdesign/core` (`Card`, `Button`, `Badge`, `Dialog`, `AlertDialog`, `TextInput`, `Select`, `Table`, `ProgressBar`) bridged to the canonical CSS variables in `frontend/src/styles/globals.css`.

```yaml
components:
  shellLight:
    backgroundColor: "{colors.light.surface0}"
    textColor: "{colors.light.textPrimary}"
    padding: "{spacing.2xl}"
  shellDark:
    backgroundColor: "{colors.dark.surface0}"
    textColor: "{colors.dark.textPrimary}"
    padding: "{spacing.2xl}"
  cardLight:
    backgroundColor: "{colors.light.surface1}"
    textColor: "{colors.light.textPrimary}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
    typography: "{typography.body}"
  cardDark:
    backgroundColor: "{colors.dark.surface1}"
    textColor: "{colors.dark.textPrimary}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
    typography: "{typography.body}"
  cardMutedWellLight:
    backgroundColor: "{colors.light.surface2}"
    textColor: "{colors.light.textMuted}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
    typography: "{typography.caption}"
  cardMutedWellDark:
    backgroundColor: "{colors.dark.surface2}"
    textColor: "{colors.dark.textMuted}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
    typography: "{typography.caption}"
  popoverLight:
    backgroundColor: "{colors.light.surfacePopover}"
    textColor: "{colors.light.textPrimary}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
  popoverDark:
    backgroundColor: "{colors.dark.surfacePopover}"
    textColor: "{colors.dark.textPrimary}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
  buttonPrimary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.onAccent}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
    typography: "{typography.body}"
  buttonPrimaryHover:
    backgroundColor: "{colors.accentHover}"
    textColor: "{colors.onAccent}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
    typography: "{typography.body}"
  accentLinkLight:
    backgroundColor: "{colors.light.accentSoft}"
    textColor: "{colors.light.accentText}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
    typography: "{typography.caption}"
  accentLinkDark:
    backgroundColor: "{colors.dark.accentSoft}"
    textColor: "{colors.dark.accentText}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
    typography: "{typography.caption}"
  badgeSuccessLight:
    backgroundColor: "{colors.light.successSoft}"
    textColor: "{colors.light.success}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
    typography: "{typography.caption}"
  badgeSuccessDark:
    backgroundColor: "{colors.dark.successSoft}"
    textColor: "{colors.dark.success}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
    typography: "{typography.caption}"
  badgeWarningLight:
    backgroundColor: "{colors.light.warningSoft}"
    textColor: "{colors.light.warning}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
    typography: "{typography.caption}"
  badgeWarningDark:
    backgroundColor: "{colors.dark.warningSoft}"
    textColor: "{colors.dark.warning}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
    typography: "{typography.caption}"
  badgeDestructiveLight:
    backgroundColor: "{colors.light.destructiveSoft}"
    textColor: "{colors.light.destructive}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
    typography: "{typography.caption}"
  badgeDestructiveDark:
    backgroundColor: "{colors.dark.destructiveSoft}"
    textColor: "{colors.dark.destructive}"
    rounded: "{rounded.full}"
    padding: "{spacing.xs}"
    typography: "{typography.caption}"
  heroCounter:
    backgroundColor: "{colors.light.surface1}"
    textColor: "{colors.light.textPrimary}"
    typography: "{typography.heroTotal}"
  headingSection:
    backgroundColor: "{colors.light.surface0}"
    textColor: "{colors.light.textPrimary}"
    typography: "{typography.heading1}"
  headingCard:
    backgroundColor: "{colors.light.surface1}"
    textColor: "{colors.light.textPrimary}"
    typography: "{typography.heading2}"
  headingSub:
    backgroundColor: "{colors.light.surface1}"
    textColor: "{colors.light.textPrimary}"
    typography: "{typography.heading3}"
  monoValue:
    backgroundColor: "{colors.light.surface1}"
    textColor: "{colors.light.textPrimary}"
    typography: "{typography.mono}"
```

## Do's and Don'ts

- **Do** use semantic tokens (`--surface-0/1/2`, `--text-primary`, `--text-muted`, `--border`, `--accent`, `--success`, `--warning`, `--destructive`) or bridged Astryx tokens instead of raw hex literals or Tailwind palette classes (`bg-red-500`, `text-gray-600`).
- **Do** preserve `tabular-nums` (`.num`) on all monetary amounts, percentages, counts, and ledger columns.
- **Do** step Dark Mode elevation cleanly (`#121417` canvas → `#1A1E23` card → `#242A32` popover/muted well).
- **Don't** alter grid/flex structure, column counts, spacing, padding, or component hierarchy on the Overview page (`/`).
- **Don't** animate layout properties (`width`, `height`, `top`, `left`, `margin`, `padding`); animate only `transform` and `opacity` inside 200–300ms and honor `prefers-reduced-motion`.
- **Don't** edit generated files under `frontend/src/themes/ledger/` directly; override tokens via `@layer astryx-theme` in `frontend/src/styles/globals.css`.
