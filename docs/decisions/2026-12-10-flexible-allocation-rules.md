# ADR: Fixed-Dollar Priority Buckets and Per-Source Rule Overrides

- **Date:** 2026-12-10
- **Status:** accepted
- **Spec:** [`docs/specs/21-flexible-allocation-rules.md`](../specs/21-flexible-allocation-rules.md)

## Context
Allocation rules were global percentages only, so "$1,500 rent comes off the top" or "freelance pay all goes to Investments" couldn't be expressed.

## Decision
- One rule row is **either** a percentage (`weight_bps`) **or** a fixed amount (`fixed_cents`), enforced by `CHECK ((weight_bps IS NULL) <> (fixed_cents IS NULL))` on both dialects. `allocation_rules.source_id` (FK `sources`, `ON DELETE CASCADE`) scopes a rule to one source. This ships as Alembic `0009`; SQLite rebuilds the table from the ORM DDL with foreign keys off.
- **Engine** (backend `allocate_cents_largest_remainder` and frontend `allocateCentsLargestRemainder`, sharing `shared/lrm-parity-vectors.json`): fund fixed rules in `sort_order`, each up to what's left (partial funding). Then split the remainder across percentage rules with the Largest Remainder Method. Every cent is conserved.
- **Scope:** if a source has any active rules of its own, they **replace** the global rules for that source's paycheques (`rules_for_source`). The 100% cap applies per scope, and fixed rules don't count toward it.
- Source merge (F17) moves the merged source's rules to the target only when the target has none, so the target's rules win.
- "Edit split" batch mode edits only percentage rules that apply to all sources. Fixed and per-source rules are edited one at a time.

## Alternatives considered
- **Separate tables for fixed and percentage rules.** Rejected: two lists to order, two code paths in every consumer.
- **Per-source rules stacking on top of global ones.** Rejected by the user: replacement is easier to predict and to cap.
- **Skipping an underfunded fixed bucket.** Rejected by the user: partial funding keeps rent first even on a short cheque.

## Consequences / Trade-offs
- `weight_bps` is nullable everywhere. UI code must treat `null` as "fixed amount" (the TypeScript type is `number | null`).
- Existing F12 snapshots are untouched; new rules apply to new paycheques only.
- The SQLite rebuild relies on `sort_order` and `active` server defaults, which were added to the model and to Postgres in `0009`.
