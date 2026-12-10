import { importRowSchema, type ParsedRow } from '@/features/paycheques/schemas/import-schema';

const MISMATCH_WARNING = "Gross minus tax and deductions doesn't equal take-home";

function parseMoneyCents(value: string | null | undefined): number | null {
  if (!value) return null;
  const cleaned = value.replace(/[$€£,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

function warningBelongsToPatchedField(warning: string, patch: Partial<ParsedRow>): boolean {
  const w = warning.toLowerCase();
  if ('paid_on' in patch && (w.includes('date') || w.includes('paid_on'))) return true;
  if ('source_name' in patch && (w.includes('payer') || w.includes('source'))) return true;
  if (
    'amount' in patch &&
    (w.includes('take-home') ||
      w.includes('cheque amount') ||
      w.includes('unusually large') ||
      w.includes('disagree') ||
      w.includes('registration number') ||
      w.includes('cheque number'))
  ) {
    return true;
  }
  const touchedMoney =
    'amount' in patch ||
    'gross' in patch ||
    'tax' in patch ||
    'deductions' in patch ||
    'reimbursement' in patch;
  if (
    touchedMoney &&
    (w.includes("doesn't equal take-home") ||
      w.includes('deductions calculated') ||
      w.includes('exceed gross') ||
      w.includes('must be at least take-home') ||
      w.includes('less than take-home') ||
      w.includes('greater than or equal') ||
      w.includes('cannot exceed') ||
      ('reimbursement' in patch && w.includes('reimburs')))
  ) {
    return true;
  }
  if ('gross' in patch && w.includes('gross')) return true;
  if ('tax' in patch && w.includes('tax')) return true;
  if ('deductions' in patch && w.includes('deduction')) return true;
  if ('hours' in patch && w.includes('hour')) return true;
  if ('note' in patch && w.includes('note')) return true;
  return false;
}

/** Same tuple the backend dedups on, keyed by source name instead of id. */
export function importRowKey(row: ParsedRow): string | null {
  const src = row.source_name?.trim().toLowerCase();
  const cents = parseMoneyCents(row.amount);
  return src && row.paid_on && cents !== null ? `${src}|${row.paid_on}|${cents}` : null;
}

/** Rows the server would skip: already saved (`duplicate_of`) or repeated earlier in this batch. */
export function flagImportDuplicates(rows: ParsedRow[]): boolean[] {
  const seen = new Set<string>();
  return rows.map((row) => {
    const key = importRowKey(row);
    const repeated = key !== null && seen.has(key);
    if (key) seen.add(key);
    return row.duplicate_of != null || repeated;
  });
}

export function reconcileEditedImportRow<T extends ParsedRow>(
  row: T,
  patch: Partial<ParsedRow>
): T {
  const next: T = { ...row, ...patch };
  const warnings = (row.warnings ?? []).filter((w) => !warningBelongsToPatchedField(w, patch));

  const touchedMoney =
    'amount' in patch ||
    'gross' in patch ||
    'tax' in patch ||
    'deductions' in patch ||
    'reimbursement' in patch;
  const netCents = parseMoneyCents(next.amount);
  const grossCents = parseMoneyCents(next.gross);
  if (grossCents !== null && netCents !== null) {
    const rawTaxCents = parseMoneyCents(next.tax);
    const rawDedCents = parseMoneyCents(next.deductions);
    const taxCents = rawTaxCents ?? 0;
    const dedCents = rawDedCents ?? 0;
    const reimbCents = parseMoneyCents(next.reimbursement) ?? 0;
    const hasBreakdown = rawTaxCents !== null || rawDedCents !== null;
    const grossTooLow = grossCents < netCents - reimbCents;
    const mismatch = Math.abs(grossCents - (taxCents + dedCents) + reimbCents - netCents) > 1;
    if ((hasBreakdown || grossTooLow) && mismatch && !warnings.includes(MISMATCH_WARNING)) {
      warnings.push(MISMATCH_WARNING);
    }
  } else if (touchedMoney && next.gross == null) {
    // Gross was cleared; no gross-to-net mismatch remains.
  }

  const schemaResult = importRowSchema.safeParse(next);
  const confidence = warnings.length === 0 && schemaResult.success ? 1 : row.confidence;

  return {
    ...next,
    warnings,
    confidence,
  };
}
