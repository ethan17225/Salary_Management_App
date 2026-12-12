'use client';

import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from '@heroicons/react/24/outline';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { PageHeader } from '@/components/layout/page-header';
import { useDialogs } from '@/components/ui/dialog-provider';
import { SessionErrorBanner } from '@/components/ui/session-error-banner';
import { YearDropdown } from '@/components/ui/year-dropdown';
import {
  allocateCentsLargestRemainder,
  computeAggregateAllocations,
  rulesForSource,
  type AllocationCategory,
  type AllocationRule,
} from '@/lib/allocation-engine';
import { computeAggregateTaxSummary } from '@/lib/tax-intelligence';
import {
  cn,
  plural,
  previousYearSlice,
  ratePointsDelta,
  resolveYearFilter,
  SOURCE_COLORS,
} from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import {
  applyAllocationPresetAction,
  batchUpdateAllocationsAction,
  deleteAllocationRuleAction,
  restoreAllocationRulesAction,
  saveAllocationRuleAction,
} from '../actions';
import { backfillSplitsAction } from '@/features/paycheques/actions/split-actions';
import { MoneyToMoveCard } from './money-to-move-card';
import type { Paycheque, Source } from '@/types/payday';

const CATEGORY_LABELS: Record<AllocationCategory, string> = {
  essentials: 'Essentials',
  investments: 'Investments',
  savings: 'Savings',
  lifestyle: 'Lifestyle',
};

const CATEGORY_OPTIONS = [
  { value: 'essentials', label: 'Essentials' },
  { value: 'investments', label: 'Investments' },
  { value: 'savings', label: 'Savings' },
  { value: 'lifestyle', label: 'Lifestyle' },
];

const PRESET_CARDS = [
  {
    id: '50-30-20',
    title: '50 / 30 / 20 Balanced',
    desc: '50% Essentials · 20% Investments · 30% Lifestyle',
  },
  {
    id: 'student-coop',
    title: 'Co-op / Student Plan',
    desc: '50% Tuition & Rent · 25% TFSA/FHSA · 10% Emergency · 15% Campus/Fun',
  },
  {
    id: 'aggressive-saver',
    title: 'Aggressive Wealth Builder',
    desc: '45% Portfolio · 35% Fixed Costs · 10% Cash Reserve · 10% Fun',
  },
] as const;

const PRESET_OPTIONS = PRESET_CARDS.map((p) => ({
  value: p.id,
  label: p.title,
  description: p.desc,
}));

interface AllocationsDashboardProps {
  rules: AllocationRule[];
  paycheques: Paycheque[];
  sources: Source[];
  initialYear?: string;
  today: string;
}

export function AllocationsDashboard({
  rules,
  paycheques,
  sources,
  initialYear,
  today,
}: AllocationsDashboardProps) {
  const { fmt, symbol } = useMoney();
  const router = useRouter();
  const { toast, errorToast } = useDialogs();
  const searchParams = useSearchParams();
  const yearParam = searchParams.get('year') ?? initialYear;

  const { activeYear, inY, yearOptions } = useMemo(
    () => resolveYearFilter(paycheques, yearParam, false, today),
    [paycheques, yearParam, today]
  );

  const sourcesById = useMemo(
    () => new Map(sources.map((s) => [s.id, s])),
    [sources]
  );

  const report = useMemo(
    () => computeAggregateAllocations(inY, rules, sourcesById),
    [inY, rules, sourcesById]
  );
  const allocatedShareDelta = useMemo(() => {
    if (activeYear === 'all' || report.totalDistributableCents === 0) return null;
    const prev = previousYearSlice(paycheques, activeYear, today);
    if (prev.length === 0) return null;
    const prevReport = computeAggregateAllocations(prev, rules, sourcesById);
    if (prevReport.totalDistributableCents === 0) return null;
    const share = (r: typeof report) =>
      Math.round((r.totalAllocatedCents * 10000) / r.totalDistributableCents);
    return ratePointsDelta(share(report), share(prevReport), activeYear - 1);
  }, [activeYear, paycheques, today, rules, sourcesById, report]);

  const overallReport = useMemo(
    () => computeAggregateAllocations(paycheques, rules, sourcesById),
    [paycheques, rules, sourcesById]
  );
  const canBackfillLegacy =
    overallReport.legacyPaychequeCount > 0 &&
    (rules.some((r) => Boolean(r.active)) || sources.some((s) => !s.is_tax_withheld));

  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [formState, setFormState] = useState<{
    id?: number;
    name: string;
    category: AllocationCategory;
    amountType: 'percent' | 'fixed';
    percentage: string;
    fixedAmount: string;
    sourceId: string;
    color: string;
    sort_order: number;
    active: boolean;
  }>({
    name: '',
    category: 'investments',
    amountType: 'percent',
    percentage: '20',
    fixedAmount: '',
    sourceId: '',
    color: SOURCE_COLORS[0],
    sort_order: 1,
    active: true,
  });
  const [formErr, setFormErr] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [pending, setPending] = useState<
    'save' | 'preset' | 'backfill' | 'batch' | number | null
  >(null);
  const [confirmPresetId, setConfirmPresetId] = useState<string | null>(null);
  const [isBatchEditing, setIsBatchEditing] = useState(false);
  const [scopeFilter, setScopeFilter] = useState<'global' | number>('global');
  const [batchDraft, setBatchDraft] = useState<
    Array<{
      id: number;
      name: string;
      category: AllocationCategory;
      color: string;
      amountType: 'percent' | 'fixed';
      percentage: string;
      fixedAmount: string;
      sourceId: number | null;
      active: boolean;
    }>
  >([]);
  const [batchErr, setBatchErr] = useState('');

  const overrideSourceIds = useMemo(() => {
    const ids = new Set<number>();
    for (const r of rules) {
      if (r.source_id != null) ids.add(r.source_id);
    }
    return [...ids];
  }, [rules]);

  const effectiveScope: 'global' | number =
    scopeFilter === 'global' || overrideSourceIds.includes(scopeFilter)
      ? scopeFilter
      : 'global';

  const scopeRules = useMemo(
    () =>
      rules.filter((r) =>
        effectiveScope === 'global' ? r.source_id == null : r.source_id === effectiveScope
      ),
    [rules, effectiveScope]
  );
  const scopeActivePctRules = useMemo(
    () => scopeRules.filter((r) => Boolean(r.active) && r.weight_bps != null),
    [scopeRules]
  );
  const scopeActiveFixedRules = useMemo(
    () => scopeRules.filter((r) => Boolean(r.active) && r.fixed_cents != null),
    [scopeRules]
  );
  const scopeActiveBps = useMemo(
    () => scopeActivePctRules.reduce((s, r) => s + (r.weight_bps ?? 0), 0),
    [scopeActivePctRules]
  );
  const scopeUnallocatedBps = Math.max(0, 10000 - scopeActiveBps);

  const defaultSimSourceId = (inY[0] ?? paycheques[0])?.source_id ?? sources[0]?.id ?? null;
  const latestAmount = (inY[0] ?? paycheques[0])?.amount_cents
    ? ((inY[0] ?? paycheques[0]).amount_cents / 100).toFixed(2)
    : '1500.00';
  const [simSourceId, setSimSourceId] = useState<number | null>(defaultSimSourceId);
  const [simMode, setSimMode] = useState<'direct' | 'hourly'>('direct');
  const [simDirect, setSimDirect] = useState(latestAmount);
  const [simHourly, setSimHourly] = useState('28.50');
  const [simHours, setSimHours] = useState('80');

  const sourceDefaultWithholdingPct = (sourceId: number | null): string => {
    if (!sourceId) return '0';
    const src = sourcesById.get(sourceId);
    if (!src) return '0';
    const srcCheques = paycheques.filter((p) => p.source_id === sourceId);
    const tracked = srcCheques.filter(
      (p) =>
        typeof p.gross_cents === 'number' &&
        p.gross_cents >= p.amount_cents - (p.reimbursement_cents ?? 0)
    );
    if (!tracked.length) return '0';
    const sum = computeAggregateTaxSummary(tracked, sourcesById);
    return (sum.effectiveDeductionRateBps / 100).toFixed(1).replace(/\.0$/, '');
  };

  const [simWithholdingPct, setSimWithholdingPct] = useState<string>(() =>
    sourceDefaultWithholdingPct(defaultSimSourceId)
  );

  useEffect(() => {
    setSimDirect(latestAmount);
  }, [latestAmount]);

  const simSource = simSourceId ? sourcesById.get(simSourceId) ?? null : null;

  const { simNetCents, simReserveCents } = useMemo(() => {
    let net = 0;
    let withheldPct = 0;
    if (simMode === 'direct') {
      const n = Number(simDirect.replace(/[^0-9.]/g, ''));
      net = Number.isFinite(n) && n > 0 ? Math.round(n * 100) : 0;
    } else {
      const rate = Number(simHourly.replace(/[^0-9.]/g, ''));
      const hrs = Number(simHours.replace(/[^0-9.]/g, ''));
      const rawPct = Number(simWithholdingPct.replace(/[^0-9.]/g, ''));
      withheldPct = Number.isFinite(rawPct) ? Math.min(100, Math.max(0, rawPct)) : 0;
      const gross =
        Number.isFinite(rate) && Number.isFinite(hrs) && rate > 0 && hrs > 0
          ? Math.round(rate * hrs * 100)
          : 0;
      net = Math.round(gross * (1 - withheldPct / 100));
    }

    const simReserveBps = simSource?.tax_reserve_bps ?? 0;
    const applyReserve =
      simSource &&
      !simSource.is_tax_withheld &&
      simReserveBps > 0 &&
      (simMode === 'direct' || withheldPct === 0);
    const reserve = applyReserve
      ? Math.floor((net * simReserveBps + 5000) / 10000)
      : 0;

    return { simNetCents: net, simReserveCents: reserve };
  }, [simMode, simDirect, simHourly, simHours, simWithholdingPct, simSource]);

  const simSpendableCents = Math.max(0, simNetCents - simReserveCents);

  const simSplit = useMemo(
    () =>
      allocateCentsLargestRemainder(
        simSpendableCents,
        rulesForSource(rules, simSource?.id ?? null),
        simReserveCents
      ),
    [simSpendableCents, simReserveCents, rules, simSource]
  );

  const simAllocatedPct =
    simSpendableCents > 0 ? (simSplit.allocatedTotalCents / simSpendableCents) * 100 : 0;
  const simRemainingPct =
    simSpendableCents > 0 ? Math.max(0, 100 - simAllocatedPct) : 0;

  const simSourceOptions = useMemo(
    () => [
      { value: 'none', label: 'No source (no tax reserve)' },
      ...sources
        .filter((s) => !s.archived || s.id === simSourceId)
        .map((s) => {
          const bps = s.tax_reserve_bps ?? 0;
          return {
            value: String(s.id),
            label:
              !s.is_tax_withheld && bps > 0
                ? `${s.name} (${(bps / 100).toFixed(0)}% tax reserve)`
                : s.name,
          };
        }),
    ],
    [sources, simSourceId]
  );

  function activeRoomFor(scopeId: string, excludeId?: number): number {
    const scope = scopeId ? Number(scopeId) : null;
    const used = rules
      .filter(
        (r) => Boolean(r.active) && r.id !== excludeId && (r.source_id ?? null) === scope
      )
      .reduce((s, r) => s + (r.weight_bps ?? 0), 0);
    return Math.max(0, 10000 - used);
  }

  const otherActiveBps = useMemo(() => {
    const scope = formState.sourceId ? Number(formState.sourceId) : null;
    return rules
      .filter(
        (r) => Boolean(r.active) && r.id !== formState.id && (r.source_id ?? null) === scope
      )
      .reduce((s, r) => s + (r.weight_bps ?? 0), 0);
  }, [rules, formState.id, formState.sourceId]);

  const remainingPct = Math.max(0, (10000 - otherActiveBps) / 100);

  function ruleToInput(rule: AllocationRule) {
    return {
      id: rule.id,
      name: rule.name,
      category: rule.category,
      percentage: rule.weight_bps != null ? rule.weight_bps / 100 : null,
      fixed_amount: rule.fixed_cents != null ? rule.fixed_cents / 100 : null,
      source_id: rule.source_id ?? null,
      color: rule.color,
      sort_order: rule.sort_order,
      active: Boolean(rule.active),
    };
  }

  function ruleTargetLabel(rule: AllocationRule): string {
    const amount =
      rule.fixed_cents != null
        ? `Fixed ${fmt(rule.fixed_cents)} first`
        : `Target ${((rule.weight_bps ?? 0) / 100).toFixed(2).replace(/\.00$/, '')}%`;
    const scope = rule.source_id != null ? sourcesById.get(rule.source_id)?.name : null;
    return scope ? `${amount} · ${scope} only` : amount;
  }

  function openRuleModal(rule?: AllocationRule) {
    setFormErr('');
    setSessionExpired(false);
    if (rule) {
      setFormState({
        id: rule.id,
        name: rule.name,
        category: rule.category,
        amountType: rule.fixed_cents != null ? 'fixed' : 'percent',
        percentage: rule.weight_bps != null ? (rule.weight_bps / 100).toString() : '',
        fixedAmount: rule.fixed_cents != null ? (rule.fixed_cents / 100).toFixed(2) : '',
        sourceId: rule.source_id != null ? String(rule.source_id) : '',
        color: rule.color,
        sort_order: rule.sort_order,
        active: Boolean(rule.active),
      });
    } else {
      const nextColor =
        SOURCE_COLORS.find((c) => !rules.some((r) => r.color === c)) ?? SOURCE_COLORS[0];
      const initialScopeId = effectiveScope === 'global' ? '' : String(effectiveScope);
      const availBps = activeRoomFor(initialScopeId);
      const defaultPct = availBps > 0 ? Math.min(20, availBps / 100) : 10;
      setFormState({
        id: undefined,
        name: '',
        category: 'investments',
        amountType: 'percent',
        percentage: String(defaultPct),
        fixedAmount: '',
        sourceId: initialScopeId,
        color: nextColor,
        sort_order: rules.reduce((max, r) => Math.max(max, r.sort_order), 0) + 1,
        active: availBps > 0,
      });
    }
    setIsRuleModalOpen(true);
  }

  async function handleSaveRule(e: FormEvent) {
    e.preventDefault();
    if (pending !== null) return;
    setFormErr('');
    setSessionExpired(false);
    setPending('save');
    try {
      const { amountType, percentage, fixedAmount, sourceId, ...rest } = formState;
      const res = await saveAllocationRuleAction({
        ...rest,
        percentage: amountType === 'percent' ? Number(percentage) : null,
        fixed_amount:
          amountType === 'fixed' ? Number(fixedAmount.replace(/[$,\s]/g, '')) : null,
        source_id: sourceId ? Number(sourceId) : null,
      });
      if (!res.success) {
        setFormErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        return;
      }
      setIsRuleModalOpen(false);
      toast(formState.id ? 'Bucket updated' : `Added ${formState.name}`);
    } catch (err) {
      setFormErr(err instanceof Error ? err.message : 'Failed to save allocation rule');
    } finally {
      setPending(null);
    }
  }

  async function handleBackfillLegacy() {
    if (pending !== null) return;
    setPending('backfill');
    try {
      const res = await backfillSplitsAction();
      if (!res.success) {
        errorToast(res.error, res.sessionExpired);
        return;
      }
      toast(
        res.data?.backfilled_count
          ? `Frozen splits for ${plural(res.data.backfilled_count, 'paycheque')}`
          : 'All paycheque splits are already frozen'
      );
      router.refresh();
    } catch (err) {
      errorToast(err instanceof Error ? err.message : 'Failed to freeze past splits');
    } finally {
      setPending(null);
    }
  }

  async function handleToggleActive(rule: AllocationRule) {
    if (pending !== null) return;
    setPending(rule.id);
    try {
      const nextActive = !rule.active;
      const res = await saveAllocationRuleAction({ ...ruleToInput(rule), active: nextActive });
      if (!res.success) {
        errorToast(res.error, res.sessionExpired);
        return;
      }
      toast(nextActive ? `Activated ${rule.name}` : `Paused ${rule.name}`);
    } catch (err) {
      errorToast(err instanceof Error ? err.message : 'Failed to update bucket');
    } finally {
      setPending(null);
    }
  }

  async function handleDeleteRule(rule: AllocationRule) {
    if (pending !== null) return;
    setPending(rule.id);
    try {
      const res = await deleteAllocationRuleAction(rule.id);
      if (!res.success) {
        errorToast(res.error, res.sessionExpired);
        return;
      }
      toast(`Deleted ${rule.name}`, async () => {
        const { id: _deletedId, ...restoreInput } = ruleToInput(rule);
        const restore = await saveAllocationRuleAction(restoreInput);
        if (!restore.success) {
          throw new Error(restore.error);
        }
        toast('Bucket restored');
      });
    } catch (err) {
      errorToast(err instanceof Error ? err.message : 'Failed to delete bucket');
    } finally {
      setPending(null);
    }
  }

  async function applyPresetConfirmed(presetId: string) {
    if (pending !== null) return;
    const previousRules = rules.map((r) => {
      const { id: _previousId, ...input } = ruleToInput(r);
      return input;
    });
    setPending('preset');
    try {
      const res = await applyAllocationPresetAction(presetId);
      if (!res.success) {
        errorToast(res.error, res.sessionExpired);
        return;
      }
      setConfirmPresetId(null);
      setIsBatchEditing(false);
      router.refresh();
      if (previousRules.length > 0) {
        toast('Applied allocation preset', async () => {
          const restored = await restoreAllocationRulesAction({ rules: previousRules });
          if (!restored.success) throw new Error(restored.error);
          router.refresh();
          toast('Previous buckets restored');
        });
      } else {
        toast('Applied allocation preset');
      }
    } catch (err) {
      errorToast(err instanceof Error ? err.message : 'Failed to apply preset');
    } finally {
      setPending(null);
    }
  }

  function startBatchEdit(targetScope: 'global' | number = effectiveScope) {
    const ordered = rules
      .filter((r) =>
        targetScope === 'global' ? r.source_id == null : r.source_id === targetScope
      )
      .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
    setBatchDraft(
      ordered.map((r) => ({
        id: r.id,
        name: r.name,
        category: r.category,
        color: r.color,
        amountType: r.fixed_cents != null ? 'fixed' : 'percent',
        percentage: r.weight_bps != null ? (r.weight_bps / 100).toFixed(2).replace(/\.?0+$/, '') : '',
        fixedAmount: r.fixed_cents != null ? (r.fixed_cents / 100).toFixed(2) : '',
        sourceId: r.source_id ?? null,
        active: Boolean(r.active),
      }))
    );
    setBatchErr('');
    setIsBatchEditing(true);
  }

  const { draftActiveBps, draftHasInvalid } = useMemo(() => {
    let bps = 0;
    let invalid = false;
    for (const row of batchDraft) {
      if (row.amountType === 'fixed') {
        const amt = Number(row.fixedAmount.replace(/[$€£,\s]/g, ''));
        if (!Number.isFinite(amt) || amt < 0.01 || amt > 10_000_000) {
          invalid = true;
        }
        continue;
      }
      const n = Number(row.percentage);
      if (!Number.isFinite(n) || n < 0.01 || n > 100) {
        invalid = true;
        continue;
      }
      if (row.active) bps += Math.round(n * 100);
    }
    return { draftActiveBps: bps, draftHasInvalid: invalid };
  }, [batchDraft]);

  const draftRemainingBps = 10000 - draftActiveBps;

  function moveBatchRow(index: number, delta: -1 | 1) {
    setBatchDraft((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }

  function fillBatchRemaining(id: number) {
    if (draftRemainingBps <= 0) return;
    setBatchDraft((prev) =>
      prev.map((row) => {
        if (row.id !== id || !row.active) return row;
        const cur = Number(row.percentage);
        const curBps = Number.isFinite(cur) && cur >= 0 ? Math.round(cur * 100) : 0;
        const nextPct = Math.min(100, (curBps + draftRemainingBps) / 100);
        return { ...row, percentage: nextPct.toFixed(2).replace(/\.?0+$/, '') };
      })
    );
  }

  async function saveBatchEdit() {
    if (pending !== null || batchDraft.length === 0) return;
    setBatchErr('');
    setPending('batch');
    try {
      const res = await batchUpdateAllocationsAction({
        rules: batchDraft.map((row, idx) => ({
          id: row.id,
          percentage: row.amountType === 'percent' ? row.percentage : null,
          fixed_amount:
            row.amountType === 'fixed'
              ? Number(row.fixedAmount.replace(/[$€£,\s]/g, ''))
              : null,
          source_id: row.sourceId,
          active: row.active,
          sort_order: idx + 1,
        })),
      });
      if (!res.success) {
        setBatchErr(res.error);
        return;
      }
      setIsBatchEditing(false);
      toast('Allocation split updated');
      router.refresh();
    } catch (err) {
      setBatchErr(err instanceof Error ? err.message : 'Failed to save split changes');
    } finally {
      setPending(null);
    }
  }

  function handleApplyPreset(presetId: string) {
    if (rules.length > 0) {
      setConfirmPresetId(presetId);
      return;
    }
    void applyPresetConfirmed(presetId);
  }

  const bucketSummaryById = useMemo(
    () => new Map(report.buckets.map((b) => [b.rule_id, b])),
    [report.buckets]
  );

  return (
    <section>
      <PageHeader
        title="Allocations"
        subtitle="Pay yourself first — split each deposit down to the exact cent"
        actions={
          <>
            <YearDropdown activeYear={activeYear} options={yearOptions} />
            <Button
              type="button"
              variant="primary"
              icon={<PlusIcon className="size-4" aria-hidden="true" />}
              label="Add bucket"
              isDisabled={pending !== null}
              onClick={() => openRuleModal()}
            />
          </>
        }
      />

      <Card padding={6}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="min-w-0">
            <Text as="p" type="supporting" weight="medium" color="secondary">
              {activeYear === 'all'
                ? 'Allocated across all years'
                : `Allocated in ${activeYear}`}
            </Text>
            <p className="num text-[clamp(2rem,4.5vw,3rem)] font-semibold leading-[1.1] tracking-[-0.03em] mt-1 mb-2">
              {fmt(report.totalAllocatedCents)}
            </p>
            <HStack gap={2} vAlign="center" wrap="wrap">
              <Badge
                variant="success"
                label={
                  scopeActiveFixedRules.length > 0 && scopeActivePctRules.length === 0
                    ? `${plural(scopeActiveFixedRules.length, 'fixed bucket')}`
                    : scopeActiveFixedRules.length > 0
                      ? `${plural(scopeActiveFixedRules.length, 'fixed')} + ${(scopeActiveBps / 100).toFixed(1)}%`
                      : `${(scopeActiveBps / 100).toFixed(1)}% configured`
                }
              />
              {allocatedShareDelta ? (
                <Badge label={`Share allocated ${allocatedShareDelta}`} />
              ) : null}
              <Text as="span" type="supporting" color="secondary" hasTabularNumbers>
                {fmt(report.totalUnallocatedCents)} unallocated cash buffer across{' '}
                {plural(report.paychequeCount, 'paycheque')}
                {report.totalTaxReserveCents > 0
                  ? ` (after ${fmt(report.totalTaxReserveCents)} tax reserve)`
                  : ''}
              </Text>
            </HStack>
          </div>
        </div>
      </Card>

      <MoneyToMoveCard paycheques={paycheques} sourcesById={sourcesById} today={today} />

      <div id="allocation-buckets" tabIndex={-1} className="mt-4 scroll-mt-6 focus:outline-none">
        <Card padding={5}>
          <div className="flex items-center justify-between gap-3 flex-wrap mb-3.5">
            <div>
              <Heading level={3} accessibilityLevel={2} weight="semibold">
                Pay yourself first
              </Heading>
              <Text as="p" type="supporting" color="secondary">
                Each paycheque is split across these buckets using the Largest Remainder Method.
              </Text>
            </div>
            <HStack gap={2} wrap="wrap" vAlign="center">
              {canBackfillLegacy ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  label={
                    pending === 'backfill'
                      ? 'Freezing…'
                      : `Freeze past splits (${overallReport.legacyPaychequeCount})`
                  }
                  isLoading={pending === 'backfill'}
                  isDisabled={pending !== null}
                  onClick={() => void handleBackfillLegacy()}
                />
              ) : null}
              {scopeRules.length > 0 && !isBatchEditing ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  label="Edit split"
                  isDisabled={pending !== null}
                  onClick={() => startBatchEdit(effectiveScope)}
                />
              ) : null}
              <div className="min-w-[230px]">
                <Selector
                  label="Replace buckets with a preset"
                  isLabelHidden
                  placeholder={pending === 'preset' ? 'Applying…' : 'Replace with a preset…'}
                  options={PRESET_OPTIONS}
                  value={undefined}
                  isDisabled={pending !== null || isBatchEditing}
                  onChange={(val) => {
                    if (val) void handleApplyPreset(val);
                  }}
                />
              </div>
            </HStack>
          </div>

          {overrideSourceIds.length > 0 && !isBatchEditing ? (
            <div className="mb-2 flex items-center gap-2 flex-wrap">
              <Text as="span" type="supporting" color="secondary">
                Scope:
              </Text>
              <SegmentedControl
                label="Bucket scope"
                value={effectiveScope === 'global' ? 'global' : String(effectiveScope)}
                onChange={(val) =>
                  setScopeFilter(val === 'global' ? 'global' : Number(val))
                }
                size="sm"
              >
                <SegmentedControlItem value="global" label="All sources" />
                {overrideSourceIds.map((sid) => (
                  <SegmentedControlItem
                    key={sid}
                    value={String(sid)}
                    label={sourcesById.get(sid)?.name ?? `Source #${sid}`}
                  />
                ))}
              </SegmentedControl>
            </div>
          ) : null}

          {scopeActivePctRules.length === 0 && scopeActiveFixedRules.length > 0 ? (
            <Text as="p" type="supporting" color="secondary" className="my-3.5">
              Fixed-dollar priority buckets only — funded in priority order before percentage splits.
            </Text>
          ) : (
            <div
              className="payday-bar-track w-full h-3 rounded-full bg-[var(--surface-2)] overflow-hidden flex gap-0.5 my-3.5"
              role="img"
              aria-label="Allocation proportion bar"
            >
              {scopeActivePctRules.map((b) => (
                <span
                  key={b.id}
                  className="h-full"
                  style={{
                    width: `${(b.weight_bps ?? 0) / 100}%`,
                    background: b.color,
                  }}
                  title={`${b.name}: ${((b.weight_bps ?? 0) / 100).toFixed(1)}%`}
                />
              ))}
              {scopeUnallocatedBps > 0 ? (
                <span
                  className="h-full bg-[var(--border)]"
                  style={{
                    width: `${scopeUnallocatedBps / 100}%`,
                  }}
                  title={`Unallocated buffer: ${(scopeUnallocatedBps / 100).toFixed(1)}%`}
                />
              ) : null}
            </div>
          )}

          {rules.length === 0 ? (
            <div>
              <Text as="p" type="supporting" color="secondary" className="mb-3">
                No allocation buckets yet. Start with a proven template in one click:
              </Text>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-3">
                {PRESET_CARDS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    disabled={pending !== null}
                    className="p-4 rounded-[var(--radius-container,12px)] bg-[var(--surface-2)] border border-[var(--border-subtle)] flex flex-col gap-2 text-left cursor-pointer hover:border-[var(--border)] transition-colors"
                    onClick={() => void handleApplyPreset(p.id)}
                  >
                    <strong className="text-[15px] font-semibold">{p.title}</strong>
                    <span className="text-[13px] text-[var(--text-muted)]">{p.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : isBatchEditing ? (
            <div className="mt-4 grid gap-3">
              <div className="flex items-center justify-between gap-3 flex-wrap rounded-[var(--radius-element,10px)] border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3.5 py-2.5">
                <HStack gap={2} vAlign="center" wrap="wrap">
                  <Badge
                    variant={
                      draftActiveBps > 10000
                        ? 'error'
                        : draftActiveBps === 10000
                          ? 'success'
                          : 'warning'
                    }
                    label={`${(draftActiveBps / 100).toFixed(1)}% of 100%`}
                  />
                  <Text as="span" type="supporting" color="secondary" hasTabularNumbers>
                    {draftActiveBps > 10000
                      ? `${((draftActiveBps - 10000) / 100).toFixed(1)}% over limit — lower another bucket first`
                      : draftRemainingBps > 0
                        ? `${(draftRemainingBps / 100).toFixed(1)}% unallocated buffer`
                        : '100% allocated · arrow buttons set transfer priority'}
                  </Text>
                </HStack>
                <HStack gap={2} wrap="wrap">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    label="Cancel"
                    isDisabled={pending !== null}
                    onClick={() => {
                      setIsBatchEditing(false);
                      setBatchErr('');
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    label={pending === 'batch' ? 'Saving…' : 'Save split'}
                    isLoading={pending === 'batch'}
                    isDisabled={
                      pending !== null || draftHasInvalid || draftActiveBps > 10000
                    }
                    onClick={() => void saveBatchEdit()}
                  />
                </HStack>
              </div>

              {batchErr ? (
                <p
                  role="alert"
                  className="text-[13px] text-[var(--destructive)]"
                >
                  {batchErr}
                </p>
              ) : null}

              <div className="grid gap-2.5">
                {batchDraft.map((row, idx) => (
                  <div
                    key={row.id}
                    className={cn(
                      'p-3.5 rounded-[var(--radius-container,12px)] bg-[var(--surface-2)] border border-[var(--border-subtle)] flex items-center justify-between gap-3 flex-wrap',
                      !row.active && 'opacity-70'
                    )}
                  >
                    <HStack gap={2} vAlign="center" wrap="wrap" className="min-w-0">
                      <HStack gap={1}>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          isIconOnly
                          icon={<ArrowUpIcon className="size-4" aria-hidden="true" />}
                          label={`Move ${row.name} up`}
                          isDisabled={idx === 0 || pending !== null}
                          onClick={() => moveBatchRow(idx, -1)}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          isIconOnly
                          icon={<ArrowDownIcon className="size-4" aria-hidden="true" />}
                          label={`Move ${row.name} down`}
                          isDisabled={idx === batchDraft.length - 1 || pending !== null}
                          onClick={() => moveBatchRow(idx, 1)}
                        />
                      </HStack>
                      <span
                        className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                        style={{ '--c': row.color } as CSSProperties}
                      />
                      <strong className="text-[14px] font-semibold">{row.name}</strong>
                      <Badge label={CATEGORY_LABELS[row.category]} />
                    </HStack>
                    <HStack gap={2} vAlign="center" wrap="wrap">
                      <CheckboxInput
                        label="Active"
                        htmlName={`batch-active-${row.id}`}
                        value={row.active}
                        onChange={(checked) =>
                          setBatchDraft((prev) =>
                            prev.map((item) =>
                              item.id === row.id ? { ...item, active: checked } : item
                            )
                          )
                        }
                      />
                      {row.amountType === 'fixed' ? (
                        <>
                          <span className="text-[13px] text-[var(--text-muted)]">
                            {symbol}
                          </span>
                          <div className="w-[120px]">
                            <TextInput
                              label={`${row.name} fixed amount`}
                              isLabelHidden
                              htmlName={`batch-fixed-${row.id}`}
                              inputMode="decimal"
                              value={row.fixedAmount}
                              onChange={(val) =>
                                setBatchDraft((prev) =>
                                  prev.map((item) =>
                                    item.id === row.id ? { ...item, fixedAmount: val } : item
                                  )
                                )
                              }
                            />
                          </div>
                          <Badge label="Fixed first" />
                        </>
                      ) : (
                        <>
                          <div className="w-[110px]">
                            <TextInput
                              label={`${row.name} percentage`}
                              isLabelHidden
                              htmlName={`batch-pct-${row.id}`}
                              inputMode="decimal"
                              value={row.percentage}
                              onChange={(val) =>
                                setBatchDraft((prev) =>
                                  prev.map((item) =>
                                    item.id === row.id ? { ...item, percentage: val } : item
                                  )
                                )
                              }
                            />
                          </div>
                          <span className="text-[13px] text-[var(--text-muted)]">%</span>
                          {row.active && draftRemainingBps > 0 ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              label={`Fill remaining ${(draftRemainingBps / 100).toFixed(1).replace(/\.0$/, '')}%`}
                              isDisabled={pending !== null}
                              onClick={() => fillBatchRemaining(row.id)}
                            />
                          ) : null}
                        </>
                      )}
                    </HStack>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4 mt-4">
              {rules.map((rule) => {
                const summary = bucketSummaryById.get(rule.id);
                const isActive = Boolean(rule.active);
                const busy = pending === rule.id;
                return (
                  <div
                    key={rule.id}
                    style={{ '--c': rule.color } as CSSProperties}
                    className={cn(
                      'relative overflow-hidden p-4 rounded-[var(--radius-container,12px)] bg-[color-mix(in_srgb,var(--c)_6%,var(--surface-1))] border border-[color-mix(in_srgb,var(--c)_24%,var(--border-subtle))] flex flex-col gap-3',
                      !isActive && 'opacity-60'
                    )}
                  >
                    <span className="absolute inset-x-0 top-0 h-[3px] bg-(--c)" aria-hidden="true" />
                    <div className="flex items-start justify-between gap-2 pt-0.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block" aria-hidden="true" />
                        <strong className="text-[15px] font-semibold text-[var(--text-primary)] leading-snug">
                          {rule.name}
                        </strong>
                      </div>
                      <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[color-mix(in_srgb,var(--c)_14%,var(--surface-1))] text-[var(--text-primary)] border border-[color-mix(in_srgb,var(--c)_26%,transparent)]">
                        {CATEGORY_LABELS[rule.category]}
                      </span>
                    </div>
                    <div>
                      <p className="num text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--text-primary)] my-1">
                        {isActive ? fmt(summary?.total_allocated_cents ?? 0) : 'Paused'}
                      </p>
                      <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                        {ruleTargetLabel(rule)} ·{' '}
                        {isActive
                          ? `${fmt(summary?.average_per_cheque_cents ?? 0)} / cheque`
                          : 'Excluded from splits'}
                      </Text>
                    </div>
                    <HStack
                      gap={1.5}
                      wrap="wrap"
                      className="mt-auto pt-3 border-t border-[color-mix(in_srgb,var(--c)_16%,var(--border-subtle))]"
                    >
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        label="Edit"
                        aria-label={`Edit ${rule.name}`}
                        isDisabled={pending !== null}
                        onClick={() => openRuleModal(rule)}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        label={busy ? 'Saving…' : isActive ? 'Pause' : 'Activate'}
                        aria-label={
                          busy
                            ? `Saving ${rule.name}`
                            : isActive
                              ? `Pause ${rule.name}`
                              : `Activate ${rule.name}`
                        }
                        isLoading={busy}
                        isDisabled={pending !== null}
                        onClick={() => void handleToggleActive(rule)}
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        label="Delete"
                        aria-label={`Delete ${rule.name}`}
                        isDisabled={pending !== null}
                        onClick={() => void handleDeleteRule(rule)}
                      />
                    </HStack>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-4">
        <Card padding={5}>
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <div>
              <Heading level={3} accessibilityLevel={2} weight="semibold">
                Try a split
              </Heading>
              <Text as="p" type="supporting" color="secondary">
                Preview how a paycheque or hourly shift splits across your active buckets.
              </Text>
            </div>
            <HStack gap={2} wrap="wrap" vAlign="center">
              {sources.length > 0 ? (
                <div className="min-w-[210px]">
                  <Selector
                    label="Source for preview"
                    isLabelHidden
                    options={simSourceOptions}
                    value={simSourceId ? String(simSourceId) : 'none'}
                    onChange={(val) => {
                      const nextId = val && val !== 'none' ? Number(val) : null;
                      setSimSourceId(nextId);
                      setSimWithholdingPct(sourceDefaultWithholdingPct(nextId));
                    }}
                  />
                </div>
              ) : null}
              <SegmentedControl
                label="Split preview mode"
                value={simMode}
                onChange={(v) => setSimMode(v as 'direct' | 'hourly')}
                size="sm"
              >
                <SegmentedControlItem value="direct" label="Deposit amount" />
                <SegmentedControlItem value="hourly" label="Hourly wage" />
              </SegmentedControl>
            </HStack>
          </div>

          {simMode === 'direct' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 items-end">
              <TextInput
                label={`Net deposit (${symbol})`}
                htmlName="simDirect"
                inputMode="decimal"
                autoComplete="off"
                value={simDirect}
                onChange={setSimDirect}
              />
              <div>
                <Text as="p" type="supporting" color="secondary">
                  Into buckets
                </Text>
                <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1 mb-0.5 truncate">
                  {fmt(simSplit.allocatedTotalCents)}
                </p>
                <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                  {simAllocatedPct.toFixed(1)}% of{' '}
                  {simReserveCents > 0 ? 'spendable pay' : 'deposit'}
                </Text>
              </div>
              <div>
                <Text as="p" type="supporting" color="secondary">
                  Left unallocated
                </Text>
                <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1 mb-0.5 truncate">
                  {fmt(simSplit.unallocatedCents)}
                </p>
                <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                  {simRemainingPct.toFixed(1)}% remaining
                </Text>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4 items-end">
              <TextInput
                label="Hourly wage (gross)"
                htmlName="simHourly"
                inputMode="decimal"
                autoComplete="off"
                value={simHourly}
                onChange={setSimHourly}
              />
              <TextInput
                label="Hours per pay period"
                htmlName="simHours"
                inputMode="decimal"
                autoComplete="off"
                value={simHours}
                onChange={setSimHours}
              />
              <TextInput
                label="Withholding %"
                htmlName="simWithholdingPct"
                inputMode="decimal"
                autoComplete="off"
                value={simWithholdingPct}
                onChange={setSimWithholdingPct}
              />
              <div>
                <Text as="p" type="supporting" color="secondary">
                  Net paycheque
                </Text>
                <p className="num text-[24px] font-semibold leading-[1.25] tracking-[-0.02em] mt-1 mb-0.5 truncate">
                  {fmt(simNetCents)}
                </p>
                <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                  Allocated {fmt(simSplit.allocatedTotalCents)} · Buffer{' '}
                  {fmt(simSplit.unallocatedCents)}
                </Text>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            {simSplit.taxReserveCents > 0 ? (
              <div className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-[var(--radius-element,10px)] bg-[var(--surface-2)] border border-[var(--border-subtle)]">
                <span className="inline-flex items-center gap-x-2 gap-y-1 flex-wrap min-w-0">
                  <span className="size-2.5 rounded-full bg-[var(--warning-fill)] shrink-0 inline-block" />
                  <strong className="font-medium text-[14px]">Tax reserve</strong>
                  <Badge variant="warning" label="Set aside" />
                  <span className="num text-[13px] text-[var(--text-muted)]">
                    {((simSource?.tax_reserve_bps ?? 0) / 100).toFixed(0)}%
                  </span>
                </span>
                <span className="num font-semibold text-[14px]">
                  {fmt(simSplit.taxReserveCents)}
                </span>
              </div>
            ) : null}
            {simSplit.buckets.map((b) => (
              <div
                key={b.rule_id}
                className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-[var(--radius-element,10px)] bg-[var(--surface-2)] border border-[var(--border-subtle)]"
              >
                <span className="inline-flex items-center gap-x-2 gap-y-1 flex-wrap min-w-0">
                  <span
                    className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block"
                    style={{ '--c': b.color } as CSSProperties}
                  />
                  <strong className="font-medium text-[14px]">{b.name}</strong>
                  <Badge label={CATEGORY_LABELS[b.category]} />
                  <span className="num text-[13px] text-[var(--text-muted)]">
                    {b.fixed_cents != null
                      ? `Fixed ${fmt(b.fixed_cents)}`
                      : `${((b.weight_bps ?? 0) / 100).toFixed(2).replace(/\.00$/, '')}%`}
                  </span>
                </span>
                <span className="num font-semibold text-[14px]">{fmt(b.allocated_cents)}</span>
              </div>
            ))}
            {simSplit.unallocatedCents > 0 ? (
              <div className="flex items-center justify-between py-2.5 px-3 rounded-[var(--radius-element,10px)] bg-[var(--surface-2)] border border-[var(--border-subtle)]">
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span className="size-2.5 rounded-full bg-[var(--text-muted)] shrink-0 inline-block" />
                  <span className="text-[14px] text-[var(--text-muted)]">
                    Left unallocated
                  </span>
                </span>
                <span className="num text-[14px] text-[var(--text-muted)]">
                  {fmt(simSplit.unallocatedCents)}
                </span>
              </div>
            ) : null}
          </div>
        </Card>
      </div>

      <Dialog
        isOpen={isRuleModalOpen}
        onOpenChange={(open) => {
          if (!open && pending === null) setIsRuleModalOpen(false);
        }}
        width={480}
        maxHeight="88dvh"
        purpose="form"
        padding={5}
      >
        <form onSubmit={handleSaveRule} className="flex flex-col flex-1 min-h-0 gap-4">
          <DialogHeader
            title={formState.id ? `Edit ${formState.name || 'bucket'}` : 'Add allocation bucket'}
            onOpenChange={(open) => {
              if (!open && pending === null) setIsRuleModalOpen(false);
            }}
          />

          <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 py-0.5">
            <VStack gap={4}>

            <TextInput
              label="Bucket name"
              htmlName="name"
              autoComplete="off"
              enterKeyHint="next"
              placeholder="TFSA / Index Funds…"
              value={formState.name}
              onChange={(val) => setFormState((f) => ({ ...f, name: val.slice(0, 50) }))}
              isRequired
              hasAutoFocus
            />

            <SegmentedControl
              label="Amount type"
              value={formState.amountType}
              onChange={(val) => {
                const nextType = val as 'percent' | 'fixed';
                setFormState((f) => ({
                  ...f,
                  amountType: nextType,
                  active: f.id
                    ? f.active
                    : nextType === 'fixed'
                      ? true
                      : activeRoomFor(f.sourceId) > 0,
                }));
              }}
              layout="fill"
              size="sm"
            >
              <SegmentedControlItem value="percent" label="Percent of pay" />
              <SegmentedControlItem value="fixed" label="Fixed amount" />
            </SegmentedControl>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <Selector
                label="Category"
                htmlName="category"
                options={CATEGORY_OPTIONS}
                value={formState.category}
                onChange={(val) => {
                  if (val) setFormState((f) => ({ ...f, category: val as AllocationCategory }));
                }}
              />
              {formState.amountType === 'percent' ? (
                <TextInput
                  label={`Share (%) · ${remainingPct.toFixed(1)}% left`}
                  htmlName="percentage"
                  inputMode="decimal"
                  autoComplete="off"
                  enterKeyHint="done"
                  value={formState.percentage}
                  onChange={(val) => setFormState((f) => ({ ...f, percentage: val }))}
                  isRequired
                />
              ) : (
                <TextInput
                  label="Amount per paycheque"
                  htmlName="fixed_amount"
                  inputMode="decimal"
                  autoComplete="off"
                  enterKeyHint="done"
                  placeholder="1500.00"
                  description="Comes off the top before percentages."
                  value={formState.fixedAmount}
                  onChange={(val) => setFormState((f) => ({ ...f, fixedAmount: val }))}
                  isRequired
                />
              )}
            </div>

            <Selector
              label="Applies to"
              description="Pick one source to give it its own buckets instead of these."
              options={[
                { value: '', label: 'All income sources' },
                ...sources
                  .filter((src) => !src.archived || String(src.id) === formState.sourceId)
                  .map((src) => ({ value: String(src.id), label: src.name })),
              ]}
              value={formState.sourceId}
              onChange={(val) => {
                const nextSourceId = val ?? '';
                setFormState((f) => ({
                  ...f,
                  sourceId: nextSourceId,
                  active: f.id
                    ? f.active
                    : f.amountType === 'fixed'
                      ? true
                      : activeRoomFor(nextSourceId) > 0,
                }));
              }}
            />

            <label className="grid gap-1.5 text-[14px] font-medium text-[var(--text-primary)] cursor-pointer">
              <span>Colour</span>
              <span className="flex items-center gap-2.5 h-[40px] [@media(pointer:coarse)]:h-[44px] px-2.5 rounded-[var(--radius-element,10px)] border border-[var(--border)] bg-[var(--surface-1)] focus-within:outline-2 focus-within:outline-[var(--accent)] focus-within:outline-offset-2">
                <input
                  name="color"
                  type="color"
                  value={formState.color}
                  onChange={(e) => setFormState((f) => ({ ...f, color: e.target.value }))}
                  className="size-6 border-0 bg-transparent p-0 cursor-pointer focus-visible:outline-none"
                />
                <span className="num text-[13px] text-[var(--text-muted)] uppercase">
                  {formState.color}
                </span>
              </span>
            </label>

            <CheckboxInput
              label="Active in paycheque splits"
              htmlName="active"
              value={formState.active}
              onChange={(checked) => setFormState((f) => ({ ...f, active: checked }))}
            />

            {!formState.id && formState.amountType === 'percent' && otherActiveBps >= 10000 ? (
              <div className="rounded-[var(--radius-element,10px)] border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 py-2.5 text-[13px] text-[var(--text-muted)] flex items-center justify-between gap-3 flex-wrap">
                <span>You&apos;re at 100%. This bucket will be paused until you free up room.</span>
                <button
                  type="button"
                  className="payday-link text-[13px] font-medium shrink-0"
                  onClick={() => {
                    const targetScope: 'global' | number = formState.sourceId
                      ? Number(formState.sourceId)
                      : 'global';
                    setScopeFilter(targetScope);
                    setIsRuleModalOpen(false);
                    startBatchEdit(targetScope);
                    const el = document.getElementById('allocation-buckets');
                    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    el?.focus();
                  }}
                >
                  Rebalance
                </button>
              </div>
            ) : null}

            <SessionErrorBanner error={formErr} sessionExpired={sessionExpired} />
            </VStack>
          </div>

          <Divider />

          <HStack gap={2} hAlign="end" wrap="wrap">
            <Button
              type="button"
              variant="secondary"
              label="Cancel"
              isDisabled={pending !== null}
              onClick={() => setIsRuleModalOpen(false)}
            />
            <Button
              type="submit"
              variant="primary"
              label={pending === 'save' ? 'Saving…' : 'Save bucket'}
              isLoading={pending === 'save'}
              isDisabled={pending !== null}
            />
          </HStack>
        </form>
      </Dialog>

      <AlertDialog
        isOpen={confirmPresetId !== null}
        onOpenChange={(open) => {
          if (!open && pending !== 'preset') setConfirmPresetId(null);
        }}
        title="Replace custom buckets?"
        description={`Replace your ${plural(rules.length, 'bucket')} with "${
          PRESET_CARDS.find((p) => p.id === confirmPresetId)?.title ?? confirmPresetId ?? ''
        }"?`}
        cancelLabel="Cancel"
        actionLabel={pending === 'preset' ? 'Applying…' : 'Replace buckets'}
        actionVariant="destructive"
        isActionLoading={pending === 'preset'}
        onAction={() => {
          if (confirmPresetId) void applyPresetConfirmed(confirmPresetId);
        }}
      />
    </section>
  );
}
