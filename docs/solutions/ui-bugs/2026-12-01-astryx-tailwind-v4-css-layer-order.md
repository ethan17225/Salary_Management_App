# Astryx + Tailwind v4 CSS `@layer` Ordering in Next.js App Router

## Problem / Symptom
After migrating `frontend/` onto `@astryxdesign/core` (`ledger` theme) alongside Tailwind CSS v4, the first production build rendered `/login` with transparent primary buttons (`background-color: rgba(0, 0, 0, 0)`) and borderless unfocused `<TextInput>` controls, even though `[data-astryx-theme="ledger"]` and `.astryx-button` StyleX classes were present in the DOM.

## Root Cause
Next.js emits CSS chunks from `node_modules` (`@astryxdesign/core/astryx.css`) **before** `src/styles/globals.css` in `<head>`. Because `astryx.css` begins with:

```css
@layer reset, astryx-base, astryx-theme;
```

those three layers are registered first. When `globals.css` used `@import "tailwindcss";`, Tailwind injected `@layer base` (Preflight) into the last stylesheet (`globals.css`), so CSS Cascade Level 5 appended `theme` and `base` *after* `astryx-theme`. Tailwind Preflight's `@layer base` rules (`button { background-color: transparent; }` and `*, ::before, ::after { border: 0 solid; }`) then overrode Astryx's `@layer astryx-base` component styles.

## Solution
Replace `@import "tailwindcss";` in `frontend/src/styles/globals.css` with selective imports that omit Tailwind Preflight, letting `@astryxdesign/core/reset.css` own `@layer reset`:

```css
@layer reset, theme, astryx-base, astryx-theme, components, utilities;
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities);
```

Minimal base body and `[hidden]` rules live inside `@layer reset` so they stay below `astryx-base` and `astryx-theme`.

## Prevention / Guardrail
- Never use `@import "tailwindcss";` (or `tailwindcss/preflight.css`) in `frontend/src/styles/globals.css` alongside Astryx stylesheets.
- After any CSS architecture change, verify `Sign in` button computed `backgroundColor` and unfocused `TextInput` border visibility in a real browser (`agent-browser`).
