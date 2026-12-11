import type { Paycheque, Source } from '@/types/payday';

export type PaychequeRecord = Paycheque;
export type SourceRecord = Source;

export interface PaychequeTaxBreakdown {
  netCents: number;
  earnedNetCents: number;
  hasGrossBreakdown: boolean;
  effectiveGrossCents: number;
  explicitTaxCents: number;
  explicitDeductionsCents: number;
  unclassifiedWithheldCents: number;
  totalWithheldCents: number;
  netRetentionBps: number; // 10000 = 100.00%
  contractorTaxReserveCents: number;
  earnedSpendableCents: number;
  trueSpendableNetCents: number;
  grossHourlyCents: number | null;
  netHourlyCents: number | null;
}

export interface AggregateTaxSummary {
  totalNetCents: number;
  totalEffectiveGrossCents: number;
  totalWithheldCents: number;
  totalExplicitTaxCents: number;
  totalExplicitDeductionsCents: number;
  totalUnclassifiedWithheldCents: number;
  trackedNetCents: number;
  trackedGrossCents: number;
  trackedWithheldCents: number;
  coveredPaychequeCount: number;
  coveredGrossEquivCents: number;
  coveredSpendableCents: number;
  coveredEarnedSpendableCents: number;
  coveredReserveCents: number;
  coveredWithheldCents: number;
  untrackedNetCents: number;
  breakdownCoverageCount: number;
  totalPaychequeCount: number;
  effectiveDeductionRateBps: number; // Calculated across paycheques that have gross_cents logged
  netRetentionRateBps: number;
  totalUntaxedNetCents: number;
  totalContractorTaxReserveCents: number;
  totalEarnedSpendableCents: number;
  totalTrueSpendableNetCents: number;
  effectiveGrossHourlyCents: number | null;
  effectiveNetHourlyCents: number | null;
}

/**
 * Computes exact integer-cent tax & gross-to-net metrics for a single paycheque.
 */
export function computePaychequeBreakdown(
  paycheque: PaychequeRecord,
  source?: SourceRecord
): PaychequeTaxBreakdown {
  const netCents = paycheque.amount_cents;
  // Reimbursements are repaid expenses, not income, so tax math uses earned net.
  const reimbursementCents = paycheque.reimbursement_cents ?? 0;
  const earnedNetCents = netCents - reimbursementCents;
  const hasGrossBreakdown =
    typeof paycheque.gross_cents === 'number' && paycheque.gross_cents >= earnedNetCents;

  const effectiveGrossCents = hasGrossBreakdown ? paycheque.gross_cents! : earnedNetCents;
  const totalWithheldCents = hasGrossBreakdown ? effectiveGrossCents - earnedNetCents : 0;

  const explicitTaxCents = hasGrossBreakdown ? (paycheque.tax_cents ?? 0) : 0;
  const explicitDeductionsCents = hasGrossBreakdown ? (paycheque.deductions_cents ?? 0) : 0;
  const unclassifiedWithheldCents = Math.max(
    0,
    totalWithheldCents - explicitTaxCents - explicitDeductionsCents
  );

  const hasSplits = Array.isArray(paycheque.splits) && paycheque.splits.length > 0;
  // Contractor tax reserve applies if source is marked untaxed and no tax was withheld on stub
  const isTaxWithheld =
    source?.is_tax_withheld === undefined ? true : Boolean(source.is_tax_withheld);
  const reserveBps = source?.tax_reserve_bps ?? 0;

  const hasExplicitTax = explicitTaxCents > 0 || (paycheque.tax_cents ?? 0) > 0;
  const contractorTaxReserveCents = hasSplits
    ? paycheque.splits!.reduce(
        (sum, s) => (s.kind === 'tax_reserve' ? sum + s.amount_cents : sum),
        0
      )
    : !isTaxWithheld && reserveBps > 0 && !hasExplicitTax
      ? Math.floor((earnedNetCents * reserveBps + 5000) / 10000)
      : 0;

  const earnedSpendableCents = Math.max(0, earnedNetCents - contractorTaxReserveCents);
  const trueSpendableNetCents = Math.max(0, netCents - contractorTaxReserveCents);

  const netRetentionBps =
    effectiveGrossCents > 0
      ? Math.round((earnedSpendableCents * 10000) / effectiveGrossCents)
      : 10000;

  const hasHours = typeof paycheque.hours === 'number' && paycheque.hours > 0;
  const grossHourlyCents = hasHours
    ? Math.round(effectiveGrossCents / paycheque.hours!)
    : null;
  const netHourlyCents = hasHours
    ? Math.round(netCents / paycheque.hours!)
    : null;

  return {
    netCents,
    earnedNetCents,
    hasGrossBreakdown,
    effectiveGrossCents,
    explicitTaxCents,
    explicitDeductionsCents,
    unclassifiedWithheldCents,
    totalWithheldCents,
    netRetentionBps,
    contractorTaxReserveCents,
    earnedSpendableCents,
    trueSpendableNetCents,
    grossHourlyCents,
    netHourlyCents,
  };
}

/**
 * Aggregates Gross-to-Net and Tax Reserve intelligence across a filtered set of paycheques.
 */
export function computeAggregateTaxSummary(
  paycheques: PaychequeRecord[],
  sourcesById: Map<number, SourceRecord>
): AggregateTaxSummary {
  let totalNetCents = 0;
  let totalEffectiveGrossCents = 0;
  let totalWithheldCents = 0;
  let totalExplicitTaxCents = 0;
  let totalExplicitDeductionsCents = 0;
  let totalUnclassifiedWithheldCents = 0;

  let trackedGrossSumCents = 0;
  let trackedNetSumCents = 0;
  let trackedWithheldCents = 0;
  let coveredPaychequeCount = 0;
  let coveredGrossEquivCents = 0;
  let coveredSpendableCents = 0;
  let coveredEarnedSpendableCents = 0;
  let coveredReserveCents = 0;
  let coveredWithheldCents = 0;
  let untrackedNetCents = 0;
  let breakdownCoverageCount = 0;

  let totalUntaxedNetCents = 0;
  let totalContractorTaxReserveCents = 0;
  let totalEarnedSpendableCents = 0;

  let timedGrossCents = 0;
  let timedNetCents = 0;
  let timedHours = 0;

  for (const p of paycheques) {
    const source = sourcesById.get(p.source_id);
    const b = computePaychequeBreakdown(p, source);

    totalNetCents += b.netCents;
    totalEffectiveGrossCents += b.effectiveGrossCents;
    totalWithheldCents += b.totalWithheldCents;
    totalExplicitTaxCents += b.explicitTaxCents;
    totalExplicitDeductionsCents += b.explicitDeductionsCents;
    totalUnclassifiedWithheldCents += b.unclassifiedWithheldCents;
    totalEarnedSpendableCents += b.earnedSpendableCents;

    if (b.hasGrossBreakdown) {
      breakdownCoverageCount += 1;
      trackedGrossSumCents += b.effectiveGrossCents;
      trackedNetSumCents += b.netCents;
      trackedWithheldCents += b.totalWithheldCents;
    } else {
      untrackedNetCents += b.netCents;
    }

    if (b.hasGrossBreakdown || b.contractorTaxReserveCents > 0) {
      coveredPaychequeCount += 1;
      coveredGrossEquivCents += b.effectiveGrossCents;
      coveredSpendableCents += b.trueSpendableNetCents;
      coveredEarnedSpendableCents += b.earnedSpendableCents;
      coveredReserveCents += b.contractorTaxReserveCents;
      coveredWithheldCents += b.totalWithheldCents;
    }

    if (b.contractorTaxReserveCents > 0) {
      totalUntaxedNetCents += b.earnedNetCents;
      totalContractorTaxReserveCents += b.contractorTaxReserveCents;
    }

    if (typeof p.hours === 'number' && p.hours > 0) {
      timedGrossCents += b.effectiveGrossCents;
      timedNetCents += b.netCents;
      timedHours += p.hours;
    }
  }

  // Retention rate excludes non-taxable reimbursements, matching per-cheque netRetentionBps.
  const netRetentionRateBps =
    coveredGrossEquivCents > 0
      ? Math.round((coveredEarnedSpendableCents * 10000) / coveredGrossEquivCents)
      : 10000;

  const effectiveDeductionRateBps = 10000 - netRetentionRateBps;

  return {
    totalNetCents,
    totalEffectiveGrossCents,
    totalWithheldCents,
    totalExplicitTaxCents,
    totalExplicitDeductionsCents,
    totalUnclassifiedWithheldCents,
    trackedNetCents: trackedNetSumCents,
    trackedGrossCents: trackedGrossSumCents,
    trackedWithheldCents,
    coveredPaychequeCount,
    coveredGrossEquivCents,
    coveredSpendableCents,
    coveredEarnedSpendableCents,
    coveredReserveCents,
    coveredWithheldCents,
    untrackedNetCents,
    breakdownCoverageCount,
    totalPaychequeCount: paycheques.length,
    effectiveDeductionRateBps,
    netRetentionRateBps,
    totalUntaxedNetCents,
    totalContractorTaxReserveCents,
    totalEarnedSpendableCents,
    totalTrueSpendableNetCents: totalNetCents - totalContractorTaxReserveCents,
    effectiveGrossHourlyCents: timedHours > 0 ? Math.round(timedGrossCents / timedHours) : null,
    effectiveNetHourlyCents: timedHours > 0 ? Math.round(timedNetCents / timedHours) : null,
  };
}

