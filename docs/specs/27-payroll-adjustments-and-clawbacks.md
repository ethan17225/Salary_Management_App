---
status: draft
date: 2026-12-10
plan: docs/plans/2026-12-product-ux-roadmap/plan.md
resolves: [F26 Part B]
---

# Spec: Payroll Adjustments & Clawbacks — V2 (Deferred)

## Objective
Record payroll reversals and clawbacks (amounts of zero or less) without breaking splits, charts, dedup, or pay-schedule detection.

## Why deferred
Split out of F26 with the user's approval on 2026-12-10. It needs `amount_cents <= 0` for a new `kind = 'adjustment'`. See the consumer inventory in [spec 26](./26-reimbursement-and-adjustment-stubs.md#consumer-inventory-amount_cents--0--gross--net): DB CHECKs, LRM splits, the "money to move" checklist, goal and pace math, the tax summary, import dedup, and upcoming-payday detection each need an adjustment rule.

## Open Questions
1. Should an adjustment link to the paycheque it reverses, or stand alone?
2. Should adjustments reduce year totals on Overview and Taxes, or show as a separate line?
