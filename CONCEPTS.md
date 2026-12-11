# Concepts

> Shared domain vocabulary for this project — entities, named processes, and status concepts with project-specific meaning. Seeded with core domain vocabulary, then accretes as ce-compound captures and refreshes learnings; direct edits are fine. Glossary only, not a spec or catch-all.

## Accounts & Tenancy

### User Account
An authenticated ChequeMate account (`users`) identified by a unique case-insensitive email address and `scrypt`-hashed password, authenticated via a stateless HS256 JWT carried in either the HTTP-only `payday_session` cookie or an `Authorization: Bearer` header.

All domain tables (`sources`, `paycheques`, `settings`, `allocation_rules`, `source_aliases`, and `import_pipeline_logs`) are strictly scoped by `user_id` so each user sees and mutates only their own data. Pre-existing single-user records migrate idempotently under the seeded `Demo User` (`demo@payday.local`).

## Income & Ingestion

### Source
An income payer — categorized as a job, government transfer, or other — that owns Paycheques and declares whether tax is withheld at source, an optional contractor tax reserve rate, and a pay schedule.

A Source that has recorded Paycheques cannot be deleted and must be archived instead so historical income totals remain intact.

### Paycheque
A single recorded income deposit tied to one Source, storing take-home pay along with optional gross pay, tax, deductions, non-taxable reimbursements (`reimbursement_cents`), and hours worked.

Gross pay plus any reimbursement must be at least take-home pay, and the sum of tax and deductions cannot exceed the difference between gross and net taxable pay; supplying tax or deductions without gross automatically derives gross from take-home plus withheld amounts. Bulk imports deduplicate Paycheques deterministically by Source, pay date, and take-home amount (with deterministic `:n` hash suffixes when a user explicitly opts into importing a same-day duplicate).

### Split Snapshot
Immutable child rows (`paycheque_splits`) written in the same transaction when a Paycheque is created or imported, capturing the exact contractor `tax_reserve` and `bucket` allocation amounts computed from the rules active at that time.

Snapshots preserve historical accuracy when allocation rules or reserve rates later change; editing a paycheque's amount or source regenerates snapshots only if none are completed, otherwise flagging `splits_stale` for explicit recalculation. Legacy paycheques without snapshots fall back to live calculation and can be frozen on demand via backfill.

### Money to Move
The payday transfer checklist powered by `paycheque_splits.completed_at`, surfacing pending bucket transfers on `/allocations`, pending contractor tax reserves on `/taxes`, and an Overview header badge until each transfer is marked moved.

### Import Batch
The group of Paycheques created by a single Stage-2 Import run, linked via `paycheques.import_log_id` to its `import_pipeline_logs` row so an entire accidental import can be undone in one atomic call (`DELETE /api/paycheques/import-batches/{log_id}`).

### Display Currency
A per-user formatting preference (`settings` key `currency` ∈ `CAD`, `USD`, `EUR`, `GBP`, `AUD`) controlling currency symbols, locale formatting, chart ticks, and CSV headers without performing FX conversion or altering stored integer cents.

### Two-Stage Import
ChequeMate's split ingestion workflow separating candidate extraction (the Parse stage) from atomic persistence (the Import stage).

The Parse stage reads uploaded spreadsheets (`.csv`, `.tsv`, `.xlsx`, `.xlsm`, `.ods`), PDFs, or images (paystub, cheque, or net-only deposit notice/e-Transfer) into unpersisted candidate rows carrying confidence scores, duplicate previews, review warnings, optional sheet/column previews, and a persisted diagnostic trace without modifying saved Paycheques. The Import stage validates, deduplicates, and atomically commits the user-reviewed rows.

### Source Alias
A persistent mapping (`source_aliases`) linking a raw payer or corporate name seen on a document (such as `5024721 ONTARIO LIMITED`) to a canonical `Source`.

Aliases are recorded automatically when a user renames a parsed source during Import review, can be inspected or deleted per source in `SourceDialog`, and transfer to the target source during a Source merge.

### Sheet Preview & Interactive Mapping
Structured grid metadata (`ParsedSheetPreview`) returned by the Parse stage for multi-sheet or multi-section spreadsheets, allowing users to switch sheet tabs/dropdowns, adjust the header/start row, set default source or year values, and remap columns (including split `Month` / `Day` / `Year` date columns with forward-filled months) inside `ImportDialog` before committing.

### Statutory Withholding
A mandatory government payroll withholding deducted from gross pay, such as income tax, pension contributions (CPP/QPP, Social Security), or employment insurance (EI, Medicare).

When a paystub lists itemized withholdings without matching printed Tax and Deductions totals during vision extraction, ChequeMate aggregates Statutory Withholdings under Tax so withheld amounts reconcile with gross and take-home pay; on manual entry and statements with already-balanced summary totals, non-income-tax statutory contributions (such as CPP and EI) remain in Deductions when grouped there by the user or statement.

### Import Pipeline Log
A persisted diagnostic record of a single Parse or Import run capturing ordered intermediate extraction outputs, warnings, errors, and the returned summary.

Each Import stage log can link back to the Parse stage log that generated its candidate rows, allowing comparison between extracted values and user-corrected commits.

## Flagged ambiguities
- *"Deductions" varies by entry path and statement layout: manual entry and pre-summarized paystubs can place statutory contributions (CPP, EI) in Deductions, whereas automated itemized vision extraction without separate reconciled totals rolls Statutory Withholdings together under Tax.*
