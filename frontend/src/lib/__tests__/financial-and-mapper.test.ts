import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  allocateCentsLargestRemainder,
  computeAggregateAllocations,
  rulesForSource,
  type AllocationRule,
} from '@/lib/allocation-engine';
import { computeAggregateTaxSummary, computePaychequeBreakdown } from '@/lib/tax-intelligence';
import {
  iso,
  matchesPaychequeSearch,
  previousYearSlice,
  ratePointsDelta,
  resolveYearFilter,
  roleBadge,
  todayIso,
  withYearQuery,
  computeUpcomingPaydays,
} from '@/lib/utils';
import {
  buildRowsFromSheetOverride,
  initialSheetOverride,
} from '@/features/paycheques/lib/sheet-mapper';
import {
  flagImportDuplicates,
  reconcileEditedImportRow,
} from '@/features/paycheques/lib/import-row-reconcile';
import { importRowSchema, type ParsedRow } from '@/features/paycheques/schemas/import-schema';
import {
  bulkPaychequesSchema,
  savePaychequeSchema,
} from '@/features/paycheques/schemas/paycheque-schema';
import { mergeSourceSchema } from '@/features/sources/schemas/source-schema';
import {
  currencySchema,
  deleteAccountSchema,
  resetPasswordSchema,
} from '@/features/auth/schemas/auth-schema';
import { moneyFormatter, toCurrency } from '@/lib/utils';
import { updateGoalSchema } from '@/features/overview/schemas/goal-schema';
import { computeOverviewYearSlice } from '@/features/overview/lib/compute-overview';
import { sanitizeNextPath } from '@/lib/auth-redirect';
import {
  allocationRuleSaveSchema,
  batchAllocationRulesSchema,
  restoreAllocationRulesSchema,
} from '@/features/allocations/schemas';
import type { Paycheque, Source } from '@/types/payday';

const SAMPLE_RULES: AllocationRule[] = [
  { id: 1, name: 'Essentials', category: 'essentials', weight_bps: 3334, color: '#2563eb', sort_order: 1, active: 1 },
  { id: 2, name: 'Investments', category: 'investments', weight_bps: 3333, color: '#0d7480', sort_order: 2, active: 1 },
  { id: 3, name: 'Lifestyle', category: 'lifestyle', weight_bps: 3333, color: '#c2410c', sort_order: 3, active: 1 },
  { id: 4, name: 'Paused', category: 'savings', weight_bps: 5000, color: '#64748b', sort_order: 4, active: 0 },
];

test('allocateCentsLargestRemainder conserves every cent', () => {
  const res = allocateCentsLargestRemainder(100_000, SAMPLE_RULES);
  assert.deepEqual(
    res.buckets.map((b) => b.allocated_cents),
    [33340, 33330, 33330]
  );
  assert.equal(res.allocatedTotalCents + res.unallocatedCents, 100_000);

  const partialRules = SAMPLE_RULES.slice(0, 3).map((r) => ({ ...r, weight_bps: 3333 }));
  const partial = allocateCentsLargestRemainder(100, partialRules);
  assert.deepEqual(
    partial.buckets.map((b) => b.allocated_cents),
    [33, 33, 33]
  );
  assert.equal(partial.unallocatedCents, 1);
  assert.equal(partial.allocatedTotalCents + partial.unallocatedCents, 100);
});

test('computeAggregateAllocations passes gross_cents so explicit contractor tax is not double-deducted', () => {
  const contractor: Source = {
    id: 10,
    name: 'Maple Design',
    kind: 'other',
    color: '#c2410c',
    archived: 0,
    is_tax_withheld: 0,
    tax_reserve_bps: 2500,
  };
  const paycheques: Paycheque[] = [
    {
      id: 1,
      source_id: 10,
      paid_on: '2026-05-01',
      amount_cents: 150_000,
      gross_cents: 200_000,
      tax_cents: 50_000,
      deductions_cents: 0,
    },
    {
      id: 2,
      source_id: 10,
      paid_on: '2026-06-01',
      amount_cents: 100_000,
      gross_cents: null,
      tax_cents: null,
      deductions_cents: null,
    },
  ];
  const sourcesById = new Map([[10, contractor]]);
  const allocReport = computeAggregateAllocations(paycheques, SAMPLE_RULES, sourcesById);
  const taxSummary = computeAggregateTaxSummary(paycheques, sourcesById);

  // Only cheque #2 (no explicit tax) triggers the 25% reserve ($250.00 = 25000 cents).
  assert.equal(allocReport.totalTaxReserveCents, 25_000);
  assert.equal(allocReport.totalTaxReserveCents, taxSummary.totalContractorTaxReserveCents);
  assert.equal(allocReport.totalDistributableCents, taxSummary.totalTrueSpendableNetCents);
  assert.equal(allocReport.totalAllocatedCents + allocReport.totalUnallocatedCents, allocReport.totalDistributableCents);
});

test('computePaychequeBreakdown handles gross-to-net invariants and hourly rates', () => {
  const b = computePaychequeBreakdown({
    id: 1,
    source_id: 1,
    paid_on: '2026-01-15',
    amount_cents: 200_000,
    gross_cents: 300_000,
    tax_cents: 70_000,
    deductions_cents: 10_000,
    hours: 80,
  });
  assert.equal(b.hasGrossBreakdown, true);
  assert.equal(b.totalWithheldCents, 100_000);
  assert.equal(b.unclassifiedWithheldCents, 20_000);
  assert.equal(b.grossHourlyCents, 3750);
  assert.equal(b.netHourlyCents, 2500);
});

test('utils date, year query, and roleBadge helpers behave consistently', () => {
  assert.equal(withYearQuery('/paycheques', 'all'), '/paycheques?year=all');
  assert.equal(withYearQuery('/paycheques?source=1', '2026'), '/paycheques?source=1&year=2026');
  assert.equal(withYearQuery('/sources', null), '/sources');

  const cheques: Paycheque[] = [
    { id: 1, source_id: 1, paid_on: '2025-12-01', amount_cents: 10_000 },
    { id: 2, source_id: 1, paid_on: '2026-01-15', amount_cents: 20_000 },
  ];
  const allState = resolveYearFilter(cheques, 'all', false, '2026-12-09');
  assert.equal(allState.activeYear, 'all');
  assert.equal(allState.inY.length, 2);

  const y2025 = resolveYearFilter(cheques, '2025', false, '2026-12-09');
  assert.equal(y2025.activeYear, 2025);
  assert.equal(y2025.inY.length, 1);

  assert.deepEqual(roleBadge('ADMIN'), { variant: 'orange', label: 'Admin' });
  assert.deepEqual(roleBadge('DEVELOPER'), { variant: 'teal', label: 'Developer' });
  assert.deepEqual(roleBadge('USER'), { variant: 'neutral', label: 'User' });
});

test('sheet-mapper rejects negative net amounts and uses local date for text dates', () => {
  const sheet = {
    name: 'Sheet1',
    raw_rows: [
      ['Date', 'Amount', 'Tax'],
      ['Jan 15, 2026', '-$500.00', '($120.00)'],
      ['2026-02-01', '$1,250.00', '-$200.00'],
      ['2026-03-01', '($75.00)', null],
      ['2026-04-01', '03-15-26', null],
    ],
    header_row_index: 0,
    default_source: 'Acme',
    default_year: 2026,
    default_note: null,
    inferred_mapping: { paid_on: 0, amount: 1, tax: 2 },
  };
  const override = initialSheetOverride(sheet);
  const rows = buildRowsFromSheetOverride(sheet, override);

  assert.equal(rows.length, 4);
  assert.equal(rows[0].paid_on, iso(new Date(Date.parse('Jan 15, 2026'))));
  assert.equal(rows[0].amount, null);
  assert.equal(rows[0].tax, '120.00');
  assert.ok(rows[0].warnings.includes('Take-home amount not found'));

  assert.equal(rows[1].paid_on, '2026-02-01');
  assert.equal(rows[1].amount, '1250.00');
  assert.equal(rows[1].tax, '200.00');
  assert.equal(rows[1].warnings.length, 0);

  assert.equal(rows[2].amount, null);
  assert.equal(rows[3].amount, null);
});

test('computeOverviewYearSlice scopes all-years goal progress to goal years and leaves goalPct uncapped', () => {
  const cheques: Paycheque[] = [
    { id: 1, source_id: 1, paid_on: '2024-06-01', amount_cents: 5_000_000 },
    { id: 2, source_id: 1, paid_on: '2025-06-01', amount_cents: 3_000_000 },
    { id: 3, source_id: 1, paid_on: '2026-06-01', amount_cents: 7_800_000 },
  ];
  const goalsByYear: Record<number, number> = { 2025: 6_000_000 };

  const allSlice = computeOverviewYearSlice(cheques, goalsByYear, 'all', '2026-12-25');
  assert.equal(allSlice.sumY, 15_800_000);
  assert.equal(allSlice.goal, 6_000_000);
  assert.equal(allSlice.goalSum, 3_000_000);
  assert.equal(allSlice.goalPct, 50);
  assert.equal(allSlice.goalLeft, 3_000_000);

  const noGoalSlice = computeOverviewYearSlice(cheques, {}, 'all', '2026-12-25');
  assert.equal(noGoalSlice.goal, 0);

  const overGoalSlice = computeOverviewYearSlice(
    [{ id: 10, source_id: 1, paid_on: '2026-06-01', amount_cents: 7_800_000 }],
    { 2026: 6_000_000 },
    '2026',
    '2026-12-25'
  );
  assert.equal(overGoalSlice.goalPct, 130);

  const decShortfall = computeOverviewYearSlice(
    [{ id: 11, source_id: 1, paid_on: '2026-12-01', amount_cents: 5_900_000 }],
    { 2026: 6_000_000 },
    '2026',
    '2026-12-25'
  );
  assert.ok(decShortfall.monthsLeft < 1);
  assert.equal(decShortfall.goalLeft, 100_000);
});

test('computeAggregateTaxSummary handles mixed T4 + untaxed contractor reserve, retention, and unclassified withholding', () => {
  const t4: Source = {
    id: 1,
    name: 'Employer T4',
    kind: 'job',
    color: '#2563eb',
    archived: 0,
    is_tax_withheld: 1,
    tax_reserve_bps: 0,
  };
  const contractor: Source = {
    id: 2,
    name: 'Client 1099',
    kind: 'other',
    color: '#c2410c',
    archived: 0,
    is_tax_withheld: 0,
    tax_reserve_bps: 3000,
  };
  const sourcesById = new Map<number, Source>([
    [1, t4],
    [2, contractor],
  ]);

  const mixed = computeAggregateTaxSummary(
    [
      {
        id: 1,
        source_id: 1,
        paid_on: '2026-01-15',
        amount_cents: 200_000,
        gross_cents: 300_000,
        tax_cents: 70_000,
        deductions_cents: 10_000,
      },
      {
        id: 2,
        source_id: 1,
        paid_on: '2026-01-30',
        amount_cents: 200_000,
      },
      {
        id: 3,
        source_id: 2,
        paid_on: '2026-02-01',
        amount_cents: 100_000,
      },
    ],
    sourcesById
  );

  assert.equal(mixed.totalUnclassifiedWithheldCents, 20_000);
  assert.equal(mixed.coveredPaychequeCount, 2);
  assert.equal(mixed.coveredReserveCents, 30_000);
  assert.equal(mixed.coveredReserveCents, mixed.totalContractorTaxReserveCents);
  assert.equal(
    mixed.coveredSpendableCents + mixed.coveredReserveCents + mixed.coveredWithheldCents,
    mixed.coveredGrossEquivCents
  );

  const pureContractor = computeAggregateTaxSummary(
    [{ id: 4, source_id: 2, paid_on: '2026-03-01', amount_cents: 100_000 }],
    sourcesById
  );
  assert.equal(pureContractor.netRetentionRateBps, 7000);
  assert.equal(pureContractor.effectiveDeductionRateBps, 3000);
});

test('computeUpcomingPaydays handles early semimonthly, same-day bonus cheques, and 3-cycle late visibility', () => {
  const semiSrc: Source = {
    id: 1,
    name: 'Semi Co',
    kind: 'job',
    color: '#2563eb',
    archived: 0,
    is_tax_withheld: 1,
    tax_reserve_bps: 0,
    pay_schedule: 'semimonthly',
  };
  const semi = computeUpcomingPaydays(
    [semiSrc],
    [{ id: 1, source_id: 1, paid_on: '2026-11-13', amount_cents: 200_000 }],
    '2026-11-20'
  );
  assert.equal(semi.length, 1);
  assert.equal(semi[0].next, '2026-11-30');

  const autoSrc: Source = {
    id: 2,
    name: 'Bonus Co',
    kind: 'job',
    color: '#16a34a',
    archived: 0,
    is_tax_withheld: 1,
    tax_reserve_bps: 0,
    pay_schedule: 'auto',
  };
  const autoRes = computeUpcomingPaydays(
    [autoSrc],
    [
      { id: 1, source_id: 2, paid_on: '2026-10-01', amount_cents: 100_000 },
      { id: 2, source_id: 2, paid_on: '2026-10-15', amount_cents: 100_000 },
      { id: 3, source_id: 2, paid_on: '2026-10-15', amount_cents: 50_000 },
      { id: 4, source_id: 2, paid_on: '2026-10-29', amount_cents: 100_000 },
    ],
    '2026-12-01' // 2+ cycles late (gap=14, next=2026-11-12, diff=19 <= 42)
  );
  assert.equal(autoRes.length, 1);
  assert.equal(autoRes[0].gap, 14);
  assert.equal(autoRes[0].next, '2026-11-12');

  const hiddenAfter3 = computeUpcomingPaydays(
    [autoSrc],
    [
      { id: 1, source_id: 2, paid_on: '2026-10-01', amount_cents: 100_000 },
      { id: 2, source_id: 2, paid_on: '2026-10-15', amount_cents: 100_000 },
      { id: 4, source_id: 2, paid_on: '2026-10-29', amount_cents: 100_000 },
    ],
    '2026-12-25' // > 3 cycles past 2026-11-12
  );
  assert.equal(hiddenAfter3.length, 0);
});

test('todayIso resolves browser IANA timezone and falls back safely to UTC', () => {
  const instant = new Date('2026-12-11T03:00:00Z');
  assert.equal(todayIso('America/Toronto', instant), '2026-12-10');
  assert.equal(todayIso('Invalid/Timezone', instant), '2026-12-11');
  assert.equal(todayIso(undefined, instant), '2026-12-11');
});

test('reconcileEditedImportRow keeps unrelated warnings and re-checks gross-to-net math', () => {
  const row = {
    source_name: null,
    paid_on: '2026-11-01',
    amount: '1500.00',
    gross: '2000.00',
    tax: '300.00',
    deductions: '100.00',
    hours: null,
    note: null,
    confidence: 0.65,
    warnings: [
      'Payer not found. Pick the source.',
      "Gross minus tax and deductions doesn't equal take-home",
    ],
    sheet_name: null,
    raw_source_name: null,
  };

  // Editing source_name drops only the payer warning and keeps breakdown mismatch + low confidence.
  const afterSource = reconcileEditedImportRow(row, { source_name: 'Acme' });
  assert.deepEqual(afterSource.warnings, [
    "Gross minus tax and deductions doesn't equal take-home",
  ]);
  assert.equal(afterSource.confidence, 0.65);

  // Fixing deductions clears the mismatch warning and promotes confidence to 1.
  const afterFix = reconcileEditedImportRow(afterSource, { deductions: '200.00' });
  assert.deepEqual(afterFix.warnings, []);
  assert.equal(afterFix.confidence, 1);

  // Creating a new mismatch re-adds the warning.
  const afterBreak = reconcileEditedImportRow(afterFix, { tax: '100.00' });
  assert.deepEqual(afterBreak.warnings, [
    "Gross minus tax and deductions doesn't equal take-home",
  ]);
});

test('sanitizeNextPath permits only safe same-origin relative paths', () => {
  assert.equal(sanitizeNextPath('/paycheques?year=2025'), '/paycheques?year=2025');
  assert.equal(sanitizeNextPath('/sources/12?year=all'), '/sources/12?year=all');
  assert.equal(sanitizeNextPath('//evil.example/phish'), '/');
  assert.equal(sanitizeNextPath('/\\evil.example'), '/');
  assert.equal(sanitizeNextPath('/\t/evil.example'), '/');
  assert.equal(sanitizeNextPath('/\t\\evil.example'), '/');
  assert.equal(sanitizeNextPath('/\r\n/evil.example'), '/');
  assert.equal(sanitizeNextPath('https://evil.example/'), '/');
  assert.equal(sanitizeNextPath('/login?next=/'), '/');
  assert.equal(sanitizeNextPath('/register'), '/');
  assert.equal(sanitizeNextPath('/forgot-password'), '/');
  assert.equal(sanitizeNextPath('/reset-password?token=abc'), '/');
  assert.equal(sanitizeNextPath(undefined), '/');
});

test('matchesPaychequeSearch matches formatted money, breakdown fields, and ignores missing notes', () => {
  const row: Paycheque = {
    id: 1,
    source_id: 1,
    paid_on: '2026-11-15',
    amount_cents: 150_000,
    gross_cents: 200_000,
    tax_cents: 45_000,
    deductions_cents: 5_000,
  };
  assert.equal(matchesPaychequeSearch(row, 'Acme', '$1,500'), true);
  assert.equal(matchesPaychequeSearch(row, 'Acme', '$2,000'), true);
  assert.equal(matchesPaychequeSearch(row, 'Acme', '450'), true);
  assert.equal(matchesPaychequeSearch(row, 'Acme', '50.00'), true);
  assert.equal(matchesPaychequeSearch(row, 'Acme', 'undefined'), false);
  assert.equal(
    matchesPaychequeSearch({ ...row, reimbursement_cents: 15_000 }, 'Acme', '€150.00'),
    true
  );
  assert.equal(moneyFormatter('CAD').shortCurrency(-1500), '-$1.5k');
  assert.equal(moneyFormatter('EUR').symbol, '€');
});

test('LRM and contractor tax reserve match shared parity vectors', () => {
  const vectorsPath = new URL('../../../../shared/lrm-parity-vectors.json', import.meta.url);
  const vectors = JSON.parse(readFileSync(vectorsPath, 'utf8')) as Array<{
    name: string;
    amount_cents: number;
    tax_cents: number | null;
    is_tax_withheld: boolean;
    tax_reserve_bps: number;
    source_id?: number;
    rules: AllocationRule[];
    expected: {
      tax_reserve_cents: number;
      distributable_cents: number;
      allocated_total_cents: number;
      unallocated_cents: number;
      buckets: Array<{ rule_id: number; allocated_cents: number }>;
    };
  }>;

  for (const vec of vectors) {
    const src: Source = {
      id: 1,
      name: 'Vector',
      kind: 'other',
      color: '#2563eb',
      archived: 0,
      is_tax_withheld: vec.is_tax_withheld ? 1 : 0,
      tax_reserve_bps: vec.tax_reserve_bps,
    };
    const breakdown = computePaychequeBreakdown(
      {
        id: 1,
        source_id: 1,
        paid_on: '2026-10-01',
        amount_cents: vec.amount_cents,
        tax_cents: vec.tax_cents,
      },
      src
    );
    assert.equal(breakdown.contractorTaxReserveCents, vec.expected.tax_reserve_cents, vec.name);

    const res = allocateCentsLargestRemainder(
      breakdown.trueSpendableNetCents,
      rulesForSource(vec.rules, vec.source_id ?? null),
      breakdown.contractorTaxReserveCents
    );
    assert.equal(res.distributableCents, vec.expected.distributable_cents, vec.name);
    assert.equal(res.allocatedTotalCents, vec.expected.allocated_total_cents, vec.name);
    assert.equal(res.unallocatedCents, vec.expected.unallocated_cents, vec.name);
    assert.deepEqual(
      res.buckets.map((b) => ({ rule_id: b.rule_id, allocated_cents: b.allocated_cents })),
      vec.expected.buckets,
      vec.name
    );
  }
});

test('computeAggregateAllocations reads immutable split snapshots and preserves deleted rules', () => {
  const updatedRules: AllocationRule[] = [
    { id: 1, name: 'Essentials', category: 'essentials', weight_bps: 9000, color: '#2563eb', sort_order: 1, active: 1 },
  ];
  const srcMap = new Map<number, Source>([
    [1, { id: 1, name: 'Client', kind: 'other', color: '#7c3aed', archived: 0, is_tax_withheld: 0, tax_reserve_bps: 4000 }],
  ]);

  const snapshotted: Paycheque = {
    id: 10,
    source_id: 1,
    paid_on: '2026-10-01',
    amount_cents: 100_000,
    splits: [
      {
        id: 1,
        paycheque_id: 10,
        kind: 'tax_reserve',
        rule_id: null,
        label: 'Tax reserve',
        category: null,
        color: '#b45309',
        weight_bps: null,
        amount_cents: 25_000,
        sort_order: 0,
        completed_at: null,
      },
      {
        id: 2,
        paycheque_id: 10,
        kind: 'bucket',
        rule_id: 1,
        label: 'Essentials',
        category: 'essentials',
        color: '#2563eb',
        weight_bps: 5000,
        amount_cents: 37_500,
        sort_order: 1,
        completed_at: null,
      },
      {
        id: 3,
        paycheque_id: 10,
        kind: 'bucket',
        rule_id: null,
        label: 'Retired Fund',
        category: 'savings',
        color: '#16a34a',
        weight_bps: 5000,
        amount_cents: 37_500,
        sort_order: 2,
        completed_at: null,
      },
    ],
  };

  const legacy: Paycheque = {
    id: 11,
    source_id: 1,
    paid_on: '2025-05-01',
    amount_cents: 100_000,
  };

  const breakdownSnap = computePaychequeBreakdown(snapshotted, srcMap.get(1));
  assert.equal(breakdownSnap.contractorTaxReserveCents, 25_000);
  const breakdownLegacy = computePaychequeBreakdown(legacy, srcMap.get(1));
  assert.equal(breakdownLegacy.contractorTaxReserveCents, 40_000);

  const report = computeAggregateAllocations([snapshotted, legacy], updatedRules, srcMap);
  assert.equal(report.snapshottedPaychequeCount, 1);
  assert.equal(report.legacyPaychequeCount, 1);
  assert.equal(report.totalTaxReserveCents, 65_000);
  assert.equal(report.totalAllocatedCents, 129_000);
  assert.equal(report.totalUnallocatedCents, 6_000);
  assert.equal(report.buckets.find((b) => b.rule_id === 1)?.total_allocated_cents, 91_500);
  assert.equal(report.buckets.find((b) => b.name === 'Retired Fund')?.total_allocated_cents, 37_500);
});

test('batchAllocationRulesSchema allows 100% rebalance, rejects >100% active, and ignores paused', () => {
  const validRebalance = batchAllocationRulesSchema.safeParse({
    rules: [
      { id: 1, percentage: 55, active: true, sort_order: 1 },
      { id: 2, percentage: 25, active: true, sort_order: 2 },
      { id: 3, percentage: 20, active: true, sort_order: 3 },
      { id: 4, percentage: 50, active: false, sort_order: 4 },
    ],
  });
  assert.equal(validRebalance.success, true);

  const overLimit = batchAllocationRulesSchema.safeParse({
    rules: [
      { id: 1, percentage: 60, active: true, sort_order: 1 },
      { id: 2, percentage: 41, active: true, sort_order: 2 },
    ],
  });
  assert.equal(overLimit.success, false);
});

test('bulkPaychequesSchema requires ids and a target source for reassign', () => {
  assert.equal(bulkPaychequesSchema.safeParse({ action: 'delete', ids: [1, 2] }).success, true);
  assert.equal(bulkPaychequesSchema.safeParse({ action: 'delete', ids: [] }).success, false);
  assert.equal(bulkPaychequesSchema.safeParse({ action: 'reassign', ids: [1] }).success, false);
  assert.equal(
    bulkPaychequesSchema.safeParse({ action: 'reassign', ids: [1], source_id: 3 }).success,
    true
  );
  assert.equal(bulkPaychequesSchema.safeParse({ action: 'merge', ids: [1] }).success, false);
});

test('moneyFormatter formats display currencies without touching cents; currencySchema rejects others', () => {
  assert.equal(moneyFormatter('EUR').fmt(150000), '€1,500.00');
  assert.equal(moneyFormatter('GBP').shortCurrency(12000), '£12k');
  assert.equal(moneyFormatter('USD').fmt(150000), '$1,500.00');
  assert.equal(moneyFormatter().fmt(150000), '$1,500.00');
  assert.equal(moneyFormatter('CAD'), moneyFormatter('CAD'));
  assert.equal(toCurrency('JPY'), 'CAD');
  assert.equal(toCurrency('AUD'), 'AUD');
  assert.equal(currencySchema.safeParse('JPY').success, false);
  assert.equal(currencySchema.safeParse('EUR').success, true);
});

test('deleteAccountSchema requires a password or typed DELETE', () => {
  assert.equal(deleteAccountSchema.safeParse({}).success, false);
  assert.equal(deleteAccountSchema.safeParse({ confirm: 'delete' }).success, false);
  assert.equal(deleteAccountSchema.safeParse({ confirm: 'DELETE' }).success, true);
  assert.equal(deleteAccountSchema.safeParse({ password: 'x' }).success, true);
});

test('resetPasswordSchema enforces length and matching confirmation', () => {
  const token = 't'.repeat(43);
  const ok = { token, new_password: 'Longenough1', confirm_password: 'Longenough1' };
  assert.equal(resetPasswordSchema.safeParse(ok).success, true);
  assert.equal(resetPasswordSchema.safeParse({ ...ok, confirm_password: 'nope' }).success, false);
  assert.equal(
    resetPasswordSchema.safeParse({ ...ok, new_password: 'short', confirm_password: 'short' })
      .success,
    false
  );
  assert.equal(resetPasswordSchema.safeParse({ ...ok, token: 'x' }).success, false);
});

test('mergeSourceSchema rejects self-merge and defaults keep_name_as_alias', () => {
  assert.equal(mergeSourceSchema.safeParse({ id: 4, target_source_id: 4 }).success, false);
  const ok = mergeSourceSchema.safeParse({ id: 4, target_source_id: 7 });
  assert.equal(ok.success, true);
  assert.equal(ok.success && ok.data.keep_name_as_alias, true);
});

test('importRowSchema validates hours, note, and allow_duplicate; flagImportDuplicates matches the backend tuple', () => {
  const base: ParsedRow = {
    source_name: 'Acme',
    raw_source_name: 'Acme',
    paid_on: '2026-11-13',
    amount: '1500.00',
    gross: null,
    tax: null,
    deductions: null,
    hours: 80,
    note: 'Biweekly',
    confidence: 1,
    warnings: [],
  };
  assert.equal(importRowSchema.safeParse({ ...base, allow_duplicate: true }).success, true);
  assert.equal(importRowSchema.safeParse({ ...base, hours: 1000 }).success, false);
  assert.equal(importRowSchema.safeParse({ ...base, note: 'x'.repeat(201) }).success, false);
  assert.equal(importRowSchema.parse({ ...base, allow_duplicate: true }).allow_duplicate, true);

  const flags = flagImportDuplicates([
    base,
    { ...base, source_name: ' acme ', amount: '$1,500' },
    { ...base, amount: '1500.01' },
    { ...base, paid_on: '2026-11-27', duplicate_of: 42 },
  ]);
  assert.deepEqual(flags, [false, true, false, true]);
});

test('allocation save/restore schemas require exactly one amount and cap per scope', () => {
  const base = { name: 'Rent', category: 'essentials', color: '#2563eb', sort_order: 1, active: true };
  assert.equal(allocationRuleSaveSchema.safeParse({ ...base, fixed_amount: 1500 }).success, true);
  assert.equal(allocationRuleSaveSchema.safeParse({ ...base, percentage: 20 }).success, true);
  assert.equal(allocationRuleSaveSchema.safeParse(base).success, false);
  assert.equal(
    allocationRuleSaveSchema.safeParse({ ...base, percentage: 20, fixed_amount: 5 }).success,
    false
  );
  const scoped = (name: string, pct: number, source_id: number | null) => ({
    ...base,
    name,
    percentage: pct,
    source_id,
  });
  assert.equal(
    restoreAllocationRulesSchema.safeParse({
      rules: [scoped('A', 100, null), scoped('B', 100, 7)],
    }).success,
    true
  );
  assert.equal(
    restoreAllocationRulesSchema.safeParse({
      rules: [scoped('A', 60, 7), scoped('B', 50, 7)],
    }).success,
    false
  );
});

test('reimbursements let net exceed gross and stay out of retention and reserve math', () => {
  const stub = {
    id: 1,
    source_id: 1,
    paid_on: '2026-08-01',
    amount_cents: 165000,
    gross_cents: 200000,
    tax_cents: 40000,
    deductions_cents: 10000,
    reimbursement_cents: 15000,
  };
  const b = computePaychequeBreakdown(stub);
  assert.equal(b.hasGrossBreakdown, true);
  assert.equal(b.totalWithheldCents, 50000);
  assert.equal(b.unclassifiedWithheldCents, 0);
  assert.equal(b.netRetentionBps, 7500);
  assert.equal(b.trueSpendableNetCents, 165000);

  const contractor: Source = {
    id: 2, name: 'Gig', kind: 'other', color: '#2563eb', archived: 0,
    is_tax_withheld: 0, tax_reserve_bps: 2000,
  };
  const gig = computePaychequeBreakdown(
    { id: 2, source_id: 2, paid_on: '2026-08-02', amount_cents: 110000, reimbursement_cents: 10000 },
    contractor
  );
  assert.equal(gig.contractorTaxReserveCents, 20000);

  const form = {
    source_id: 1, amount: '1650.00', gross: '2000.00', tax: '400.00', deductions: '100.00',
    paid_on: '2026-08-01', hours: '', note: '',
  };
  assert.equal(savePaychequeSchema.safeParse(form).success, false);
  assert.equal(savePaychequeSchema.safeParse({ ...form, reimbursement: '150.00' }).success, true);
  assert.equal(
    savePaychequeSchema.safeParse({ ...form, gross: null, tax: null, deductions: null, reimbursement: '1650' })
      .success,
    false
  );
  const row: ParsedRow = {
    source_name: 'Acme', raw_source_name: 'Acme', paid_on: '2026-08-01', amount: '1650.00',
    gross: '2000.00', tax: '400.00', deductions: '100.00', hours: null, note: null,
    confidence: 1, warnings: [],
  };
  assert.equal(importRowSchema.safeParse(row).success, false);
  assert.equal(importRowSchema.safeParse({ ...row, reimbursement: '150.00' }).success, true);
  // Net-only row with reimbursement >= amount must fail client validation before submit.
  assert.equal(
    importRowSchema.safeParse({
      source_name: 'Acme', raw_source_name: 'Acme', paid_on: '2026-08-01', amount: '500.00',
      gross: null, tax: null, deductions: null, reimbursement: '500.00', hours: null, note: null,
      confidence: 1, warnings: [],
    }).success,
    false
  );

  // Float-prone decimals must pass integer-cent validation.
  assert.equal(
    savePaychequeSchema.safeParse({
      source_id: 1, amount: '1500.40', gross: '1350.30', tax: '0.00', deductions: '0.00',
      reimbursement: '150.10', paid_on: '2026-08-01', hours: '', note: '',
    }).success,
    true
  );

  // Aggregate retention & bar segments exclude reimbursements even when net > gross.
  const aggTax = computeAggregateTaxSummary(
    [
      {
        id: 10,
        source_id: 1,
        paid_on: '2026-08-01',
        amount_cents: 210_000,
        gross_cents: 200_000,
        tax_cents: 40_000,
        deductions_cents: 10_000,
        reimbursement_cents: 60_000,
      },
      {
        id: 11,
        source_id: 2,
        paid_on: '2026-08-02',
        amount_cents: 110_000,
        reimbursement_cents: 10_000,
      },
    ],
    new Map([[2, contractor]])
  );
  assert.equal(aggTax.netRetentionRateBps, 7667);
  assert.equal(aggTax.effectiveDeductionRateBps, 2333);
  assert.equal(aggTax.totalUntaxedNetCents, 100_000);
  assert.equal(aggTax.totalTrueSpendableNetCents, 300_000);

  // Legacy aggregate allocations must exclude reimbursement from contractor tax reserve.
  const aggAlloc = computeAggregateAllocations(
    [{ id: 11, source_id: 2, amount_cents: 110_000, reimbursement_cents: 10_000 }],
    [{ id: 1, name: 'Save', category: 'savings', weight_bps: 10000, color: '#16a34a', sort_order: 1, active: 1 }],
    new Map([[2, contractor]])
  );
  assert.equal(aggAlloc.totalTaxReserveCents, 20_000);
  assert.equal(aggAlloc.totalAllocatedCents, 90_000);

  // Batch schema accepts fixed buckets and validates 100% cap per scope.
  assert.equal(
    batchAllocationRulesSchema.safeParse({
      rules: [
        { id: 1, fixed_amount: 1500, source_id: null, active: true, sort_order: 1 },
        { id: 2, percentage: 100, source_id: null, active: true, sort_order: 2 },
        { id: 3, percentage: 100, source_id: 7, active: true, sort_order: 3 },
      ],
    }).success,
    true
  );
});

test('resolveYearFilter lands on the latest year with pay when the current year is empty', () => {
  const cheques = [
    { id: 1, source_id: 1, paid_on: '2024-05-01', amount_cents: 100 },
    { id: 2, source_id: 1, paid_on: '2025-03-01', amount_cents: 100 },
  ] as Paycheque[];
  assert.equal(resolveYearFilter(cheques, undefined, false, '2026-01-05').activeYear, 2025);
  assert.equal(resolveYearFilter(cheques, '2026', false, '2026-01-05').activeYear, 2026);
  assert.equal(resolveYearFilter([], undefined, false, '2026-01-05').activeYear, 2026);
  const withCurrent = [...cheques, { id: 3, source_id: 1, paid_on: '2026-01-02', amount_cents: 1 }];
  assert.equal(
    resolveYearFilter(withCurrent as Paycheque[], undefined, false, '2026-01-05').activeYear,
    2026
  );
});

test('previousYearSlice uses same-date YTD cutoff for current year and full year for past years', () => {
  const rows = [
    { paid_on: '2025-01-15' },
    { paid_on: '2025-06-10' },
    { paid_on: '2025-06-11' },
    { paid_on: '2025-12-20' },
    { paid_on: '2024-11-30' },
  ];
  assert.deepEqual(
    previousYearSlice(rows, 2026, '2026-06-10').map((r) => r.paid_on),
    ['2025-01-15', '2025-06-10']
  );
  assert.deepEqual(
    previousYearSlice(rows, 2025, '2026-06-10').map((r) => r.paid_on),
    ['2024-11-30']
  );
  assert.equal(ratePointsDelta(7500, 7290, 2025), '▲ 2.1 pts vs 2025');
  assert.equal(ratePointsDelta(7000, 7250, 2025), '▼ 2.5 pts vs 2025');
  assert.equal(ratePointsDelta(7000, null, 2025), null);
});

test('buildRowsFromSheetOverride rejects non-numeric money, truncates long labels, and unescapes CSV prefixes', () => {
  const longSource = 'A'.repeat(75);
  const sheet = {
    name: 'Pay',
    raw_rows: [
      ['Date', 'Source', 'Take-home', 'Gross', 'Note'],
      ['2026-11-01', "'=Acme Corp", 'CAD 1,500.00', 'Invoice #1234', "'@Holiday bonus"],
      ['2026-11-15', longSource, '€250.50', '£300.00', 'N'.repeat(230)],
    ],
    header_row_index: 0,
    default_source: null,
    default_year: 2026,
    default_note: null,
    inferred_mapping: { paid_on: 0, source_name: 1, amount: 2, gross: 3, note: 4 },
  };
  const override = initialSheetOverride(sheet);
  const rows = buildRowsFromSheetOverride(sheet, override);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].source_name, '=Acme Corp');
  assert.equal(rows[0].raw_source_name, '=Acme Corp');
  assert.equal(rows[0].amount, '1500.00');
  assert.equal(rows[0].gross, null);
  assert.equal(rows[0].note, '@Holiday bonus');
  assert.equal(rows[1].source_name?.length, 60);
  assert.equal(rows[1].raw_source_name?.length, 60);
  assert.equal(rows[1].amount, '250.50');
  assert.equal(rows[1].gross, '300.00');
  assert.equal(rows[1].note?.length, 200);
});

test('reconcileEditedImportRow avoids false mismatch on gross-only stubs and clears reimbursement warnings', () => {
  const grossOnlyRow: ParsedRow = {
    source_name: 'Acme',
    raw_source_name: 'Acme',
    paid_on: '2026-11-01',
    amount: '1500.00',
    gross: '2000.00',
    tax: null,
    deductions: null,
    reimbursement: null,
    hours: null,
    note: null,
    confidence: 0.7,
    warnings: ['Reimbursements must be less than take-home pay.'],
    sheet_name: null,
  };

  const clearedReimb = reconcileEditedImportRow(grossOnlyRow, { reimbursement: '€100.00' });
  assert.deepEqual(clearedReimb.warnings, []);
  assert.equal(clearedReimb.confidence, 1);

  const tooLowGross = reconcileEditedImportRow(grossOnlyRow, { gross: '1200.00' });
  assert.deepEqual(tooLowGross.warnings, [
    "Gross minus tax and deductions doesn't equal take-home",
  ]);
});

test('updateGoalSchema accepts formatted multi-currency goal strings', () => {
  assert.equal(
    updateGoalSchema.safeParse({
      goals: { '2026': '€50,000', '2027': '£ 42,500.50' },
    }).success,
    true
  );
  assert.equal(
    updateGoalSchema.safeParse({
      goals: { '2026': 'not-money' },
    }).success,
    false
  );
});
