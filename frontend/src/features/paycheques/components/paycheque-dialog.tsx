'use client';

import { useEffect, useMemo, useRef, useState, type ComponentProps, type CSSProperties, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@astryxdesign/core/Button';
import { DateInput } from '@astryxdesign/core/DateInput';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useDialogs } from '@/components/ui/dialog-provider';
import { SessionErrorBanner } from '@/components/ui/session-error-banner';
import {
  allocateCentsLargestRemainder,
  rulesForSource,
  type AllocationRule,
} from '@/lib/allocation-engine';
import { computePaychequeBreakdown } from '@/lib/tax-intelligence';
import { advancePayDate, computeUpcomingPaydays, iso } from '@/lib/utils';
import { useMoney } from '@/lib/currency-context';
import { deletePaychequeAction } from '../actions/delete-paycheque';
import { savePaychequeAction } from '../actions/save-paycheque';
import { recalculatePaychequeSplitsAction } from '../actions/split-actions';
import type { Paycheque, Source } from '@/types/payday';

interface PaychequeFormState {
  id: number | null;
  source_id: number;
  amount: string;
  gross: string;
  tax: string;
  deductions: string;
  reimbursement: string;
  paid_on: string;
  hours: string;
  note: string;
}

export function PaychequeDialog({
  sources,
  paycheques,
  allocations = [],
}: {
  sources: Source[];
  paycheques: Paycheque[];
  allocations?: AllocationRule[];
}) {
  const { fmt, formatDollars, symbol } = useMoney();
  const router = useRouter();
  const { paychequeRequest, closePaychequeDialog, openSourceDialog, toast } = useDialogs();

  const [payForm, setPayForm] = useState<PaychequeFormState>({
    id: null,
    source_id: 0,
    amount: '',
    gross: '',
    tax: '',
    deductions: '',
    reimbursement: '',
    paid_on: '',
    hours: '',
    note: '',
  });
  const [showDrawer, setShowDrawer] = useState(false);
  const [netAutoSynced, setNetAutoSynced] = useState(true);
  const [payErr, setPayErr] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [pending, setPending] = useState<'save' | 'save-another' | 'delete' | 'recalc' | null>(null);
  const [staleSplitPaychequeId, setStaleSplitPaychequeId] = useState<number | null>(null);
  const amountInputRef = useRef<HTMLInputElement | null>(null);

  const upcoming = useMemo(
    () => computeUpcomingPaydays(sources, paycheques, iso(new Date())),
    [sources, paycheques]
  );

  const srcById = (id: number) =>
    sources.find((s) => s.id === id) || { name: 'Unknown', color: '#94a3b8' };

  useEffect(() => {
    if (!paychequeRequest) return;
    const { paycheque: p, forceSourceId, prefill } = paychequeRequest;
    const nowStr = iso(new Date());
    const activeSources = sources.filter(
      (s) => !s.archived || s.id === p?.source_id || s.id === forceSourceId || s.id === prefill?.sourceId
    );
    const defaultSrc = p
      ? p.source_id
      : (prefill?.sourceId ??
        forceSourceId ??
        upcoming[0]?.source.id ??
        paycheques[0]?.source_id ??
        activeSources[0]?.id ??
        0);

    const initAmountCents = p ? p.amount_cents : prefill?.amountCents;
    const initGrossCents = p ? p.gross_cents : prefill?.grossCents;
    const initTaxCents = p ? p.tax_cents : prefill?.taxCents;
    const initDedCents = p ? p.deductions_cents : prefill?.deductionsCents;
    const initReimbCents = p?.reimbursement_cents ?? null;
    const initHours = p ? p.hours : prefill?.hours;

    const hasExactBreakdown =
      initGrossCents != null &&
      initAmountCents != null &&
      initGrossCents - (initTaxCents ?? 0) - (initDedCents ?? 0) + (initReimbCents ?? 0) ===
        initAmountCents;

    setPayErr('');
    setSessionExpired(false);
    setPending(null);
    setStaleSplitPaychequeId(null);
    setShowDrawer(initGrossCents != null || initReimbCents != null);
    setNetAutoSynced(initGrossCents != null ? hasExactBreakdown : true);
    setPayForm({
      id: p ? p.id : null,
      source_id: defaultSrc,
      amount: initAmountCents != null ? (initAmountCents / 100).toFixed(2) : '',
      gross: initGrossCents != null ? (initGrossCents / 100).toFixed(2) : '',
      tax: initTaxCents != null ? (initTaxCents / 100).toFixed(2) : '',
      deductions: initDedCents != null ? (initDedCents / 100).toFixed(2) : '',
      reimbursement: initReimbCents != null ? (initReimbCents / 100).toFixed(2) : '',
      paid_on: p ? p.paid_on : (prefill?.paidOn ?? nowStr),
      hours: initHours != null ? String(initHours) : '',
      note: p?.note ?? '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paychequeRequest]);

  const chipSources = sources.filter((s) => !s.archived || s.id === payForm.source_id);
  const lastForSrc =
    payForm.id === null ? paycheques.find((p) => p.source_id === +payForm.source_id) : null;

  const grossNum = parseFloat(payForm.gross);
  const netNum = parseFloat(payForm.amount);
  const taxNum = parseFloat(payForm.tax || '0');
  const dedNum = parseFloat(payForm.deductions || '0');
  const reimbNum = parseFloat(payForm.reimbursement || '0') || 0;
  const earnedNetNum = netNum - reimbNum;
  const hoursNum = parseFloat(payForm.hours);

  const hasLiveBalance =
    Number.isFinite(grossNum) &&
    grossNum > 0 &&
    Number.isFinite(netNum) &&
    earnedNetNum > 0 &&
    grossNum >= earnedNetNum;

  const expectedNet =
    Number.isFinite(grossNum) &&
    grossNum > 0 &&
    (payForm.tax !== '' || payForm.deductions !== '' || payForm.reimbursement !== '') &&
    Number.isFinite(taxNum) &&
    Number.isFinite(dedNum) &&
    grossNum - taxNum - dedNum > 0
      ? Math.round((grossNum - taxNum - dedNum + reimbNum) * 100) / 100
      : null;

  const netDiverged =
    expectedNet !== null &&
    expectedNet > 0 &&
    (!Number.isFinite(netNum) || Math.abs(expectedNet - netNum) >= 0.01);

  function updateBreakdownField(
    field: 'gross' | 'tax' | 'deductions' | 'reimbursement',
    value: string
  ) {
    setPayForm((f) => {
      const next = { ...f, [field]: value };
      if (netAutoSynced) {
        const g = parseFloat(next.gross);
        const t = parseFloat(next.tax || '0');
        const d = parseFloat(next.deductions || '0');
        const r = parseFloat(next.reimbursement || '0') || 0;
        if (
          Number.isFinite(g) &&
          g > 0 &&
          (next.tax !== '' || next.deductions !== '' || next.reimbursement !== '') &&
          Number.isFinite(t) &&
          Number.isFinite(d) &&
          g - t - d > 0
        ) {
          const computed = g - t - d + r;
          if (computed > 0) next.amount = computed.toFixed(2);
        }
      }
      return next;
    });
  }

  function buildSavedToast(): string {
    if (payForm.id) return 'Paycheque updated';
    const src = sources.find((s) => s.id === +payForm.source_id);
    const base = `Added ${formatDollars(+payForm.amount)} from ${src?.name ?? 'Unknown'}`;
    const netCents = Math.round(Number(payForm.amount) * 100);
    if (!Number.isFinite(netCents) || netCents <= 0) return base;
    const grossCents = payForm.gross ? Math.round(Number(payForm.gross) * 100) : null;
    const taxCents = payForm.tax ? Math.round(Number(payForm.tax) * 100) : null;
    const reimbCents = payForm.reimbursement
      ? Math.round(Number(payForm.reimbursement) * 100)
      : null;
    const breakdown = computePaychequeBreakdown(
      {
        id: 0,
        source_id: +payForm.source_id,
        paid_on: payForm.paid_on,
        amount_cents: netCents,
        gross_cents: Number.isFinite(grossCents) ? grossCents : null,
        tax_cents: taxCents,
        reimbursement_cents: Number.isFinite(reimbCents) ? reimbCents : null,
      },
      src
    );
    const split = allocateCentsLargestRemainder(
      breakdown.trueSpendableNetCents,
      rulesForSource(allocations, +payForm.source_id),
      breakdown.contractorTaxReserveCents
    );
    const parts: string[] = [];
    if (breakdown.contractorTaxReserveCents > 0) {
      parts.push(`Reserve ${fmt(breakdown.contractorTaxReserveCents)}`);
    }
    if (split.buckets.length > 0) {
      const top = split.buckets
        .slice(0, 2)
        .map((b) => `${b.name} ${fmt(b.allocated_cents)}`)
        .join(', ');
      parts.push(`${top}${split.buckets.length > 2 ? '…' : ''}`);
    }
    return parts.length > 0 ? `${base} · ${parts.join(' · ')}` : base;
  }

  async function handleSave(addAnother: boolean) {
    if (pending || chipSources.length === 0) return;
    setPayErr('');
    setSessionExpired(false);
    setPending(addAnother ? 'save-another' : 'save');
    try {
      const res = await savePaychequeAction(payForm);
      if (!res.success) {
        setPayErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        return;
      }
      if (res.data?.splits_stale && (res.data.id ?? payForm.id)) {
        setStaleSplitPaychequeId(res.data.id ?? payForm.id);
        router.refresh();
        return;
      }
      toast(buildSavedToast());
      if (addAnother) {
        setPayErr('');
        setNetAutoSynced(true);
        setShowDrawer(false);
        setPayForm((f) => {
          const src = sources.find((s) => s.id === +f.source_id);
          const srcPs = paycheques.filter((p) => p.source_id === +f.source_id).reverse();
          const nextPaidOn = advancePayDate(f.paid_on, src?.pay_schedule, srcPs) ?? f.paid_on;
          return {
            ...f,
            id: null,
            amount: '',
            gross: '',
            tax: '',
            deductions: '',
            reimbursement: '',
            paid_on: nextPaidOn,
            hours: '',
            note: '',
          };
        });
        requestAnimationFrame(() => {
          amountInputRef.current?.focus();
        });
      } else {
        closePaychequeDialog();
      }
    } catch (err) {
      setPayErr(err instanceof Error ? err.message : 'Failed to save paycheque');
    } finally {
      setPending(null);
    }
  }

  async function handleRecalculateSplits() {
    if (!staleSplitPaychequeId || pending !== null) return;
    setPayErr('');
    setSessionExpired(false);
    setPending('recalc');
    try {
      const res = await recalculatePaychequeSplitsAction(staleSplitPaychequeId);
      if (!res.success) {
        setPayErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        return;
      }
      toast('Split recalculated from current rules');
      router.refresh();
      closePaychequeDialog();
    } catch (err) {
      setPayErr(err instanceof Error ? err.message : 'Failed to recalculate split');
    } finally {
      setPending(null);
    }
  }

  async function submitPay(e: FormEvent) {
    e.preventDefault();
    await handleSave(false);
  }

  async function deletePay() {
    if (pending) return;
    const p = paycheques.find((x) => x.id === payForm.id);
    if (!p) return;
    setPayErr('');
    setSessionExpired(false);
    setPending('delete');
    try {
      const res = await deletePaychequeAction({ id: p.id });
      if (!res.success) {
        setPayErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        return;
      }
      closePaychequeDialog();
      toast(`Deleted ${fmt(p.amount_cents)} from ${srcById(p.source_id).name}`, async () => {
        const restore = await savePaychequeAction({
          source_id: p.source_id,
          amount: (p.amount_cents / 100).toFixed(2),
          gross: p.gross_cents != null ? (p.gross_cents / 100).toFixed(2) : null,
          tax: p.tax_cents != null ? (p.tax_cents / 100).toFixed(2) : null,
          deductions: p.deductions_cents != null ? (p.deductions_cents / 100).toFixed(2) : null,
          reimbursement:
            p.reimbursement_cents != null ? (p.reimbursement_cents / 100).toFixed(2) : null,
          paid_on: p.paid_on,
          hours: p.hours ?? '',
          note: p.note,
        });
        if (!restore.success) {
          throw new Error(restore.error);
        }
        toast('Paycheque restored');
      });
    } catch (err) {
      setPayErr(err instanceof Error ? err.message : 'Failed to delete paycheque');
    } finally {
      setPending(null);
    }
  }

  return (
    <Dialog
      isOpen={Boolean(paychequeRequest)}
      onOpenChange={(open) => {
        if (!open && pending === null) closePaychequeDialog();
      }}
      width={560}
      maxHeight="88dvh"
      purpose="form"
      padding={5}
    >
      <form onSubmit={submitPay} className="flex flex-col flex-1 min-h-0 gap-4">
        <DialogHeader
          title={payForm.id ? 'Edit paycheque' : 'Add paycheque'}
          onOpenChange={(open) => {
            if (!open && pending === null) closePaychequeDialog();
          }}
        />

        <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 py-0.5">
          <VStack gap={4}>

          <fieldset className="border-0 p-0 m-0 flex flex-wrap gap-2 min-w-0">
            <legend className="text-[13px] font-medium text-[var(--color-text-primary)] p-0 mb-2">
              Income source
            </legend>
            {chipSources.length === 0 ? (
              <Text as="p" type="supporting" color="secondary" className="w-full mb-1">
                Add an income source first.
              </Text>
            ) : null}
            {chipSources.map((s) => (
              <label key={s.id} className="chip" style={{ '--c': s.color } as CSSProperties}>
                <input
                  type="radio"
                  name="source_id"
                  value={s.id}
                  required
                  checked={+payForm.source_id === s.id}
                  onChange={() => setPayForm((f) => ({ ...f, source_id: s.id }))}
                />
                <span>
                  <i className="size-2.5 rounded-full bg-(--c) shrink-0 inline-block" />
                  {s.name}
                </span>
              </label>
            ))}
            <button
              type="button"
              className="inline-flex items-center gap-2 min-h-[40px] [@media(pointer:coarse)]:min-h-[44px] px-3.5 border border-dashed border-[var(--color-border-emphasized)] rounded-full font-medium text-[14px] bg-[var(--color-background-surface)] text-[var(--color-text-secondary)] cursor-pointer transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-text-primary)]"
              onClick={() =>
                openSourceDialog(null, (newSourceId) => {
                  setPayForm((f) => ({ ...f, source_id: newSourceId }));
                })
              }
            >
              + New source
            </button>
          </fieldset>

          <TextInput
            ref={amountInputRef}
            label={`Take-home amount (${symbol})`}
            htmlName="amount"
            size="lg"
            inputMode="decimal"
            enterKeyHint="next"
            autoComplete="off"
            placeholder="0.00"
            value={payForm.amount}
            onChange={(val) => {
              if (showDrawer && payForm.gross !== '') setNetAutoSynced(false);
              setPayForm((f) => ({ ...f, amount: val }));
            }}
            isRequired
            hasAutoFocus
          />

          <div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              label={
                showDrawer
                  ? '− Hide paystub breakdown'
                  : '+ Add paystub breakdown (Gross, Tax, Deductions)'
              }
              onClick={() => setShowDrawer((v) => !v)}
            />
            {showDrawer ? (
              <VStack
                gap={3}
                padding={3}
                className="mt-2 rounded-[var(--radius-container,12px)] border border-[var(--color-border)] bg-[var(--color-background-muted)]"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <TextInput
                    label={`Gross pay (${symbol})`}
                    htmlName="gross"
                    inputMode="decimal"
                    enterKeyHint="next"
                    autoComplete="off"
                    placeholder="0.00"
                    value={payForm.gross}
                    onChange={(val) => updateBreakdownField('gross', val)}
                  />
                  <TextInput
                    label={`Tax withheld (${symbol})`}
                    htmlName="tax"
                    inputMode="decimal"
                    enterKeyHint="next"
                    autoComplete="off"
                    placeholder="0.00"
                    value={payForm.tax}
                    onChange={(val) => updateBreakdownField('tax', val)}
                  />
                  <TextInput
                    label={`Deductions (${symbol})`}
                    htmlName="deductions"
                    inputMode="decimal"
                    enterKeyHint="next"
                    autoComplete="off"
                    placeholder="0.00"
                    value={payForm.deductions}
                    onChange={(val) => updateBreakdownField('deductions', val)}
                  />
                  <TextInput
                    label={`Reimbursements (${symbol})`}
                    htmlName="reimbursement"
                    inputMode="decimal"
                    enterKeyHint="next"
                    autoComplete="off"
                    placeholder="0.00"
                    description="Expense repayments that aren't income"
                    value={payForm.reimbursement}
                    onChange={(val) => updateBreakdownField('reimbursement', val)}
                  />
                </div>
                {hasLiveBalance ? (
                  <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
                    Total withheld: {formatDollars(grossNum - earnedNetNum)} · Net retention:{' '}
                    {((earnedNetNum / grossNum) * 100).toFixed(1)}%
                  </Text>
                ) : null}
                {netDiverged && expectedNet !== null ? (
                  <HStack gap={2} vAlign="center" wrap="wrap" hAlign="between">
                    <Text as="p" type="supporting" hasTabularNumbers className="text-[var(--warn)]">
                      Net differs from Gross − Tax − Deductions + Reimbursements ({formatDollars(expectedNet)}).
                    </Text>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      label={`Auto-fill Net (${formatDollars(expectedNet)})`}
                      onClick={() => {
                        setNetAutoSynced(true);
                        setPayForm((f) => ({
                          ...f,
                          amount: expectedNet.toFixed(2),
                        }));
                      }}
                    />
                  </HStack>
                ) : null}
              </VStack>
            ) : null}
          </div>

          {lastForSrc ? (() => {
            const earnedCents =
              lastForSrc.amount_cents - (lastForSrc.reimbursement_cents ?? 0);
            return (
              <div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  label={`Same as last time: ${fmt(earnedCents)}`}
                  onClick={() => {
                    const hasExact =
                      lastForSrc.gross_cents != null &&
                      lastForSrc.gross_cents -
                        (lastForSrc.tax_cents ?? 0) -
                        (lastForSrc.deductions_cents ?? 0) ===
                        earnedCents;
                    setNetAutoSynced(lastForSrc.gross_cents != null ? hasExact : true);
                    setShowDrawer(lastForSrc.gross_cents != null);
                    setPayForm((f) => ({
                      ...f,
                      amount: (earnedCents / 100).toFixed(2),
                      gross:
                        lastForSrc.gross_cents != null
                          ? (lastForSrc.gross_cents / 100).toFixed(2)
                          : '',
                      tax:
                        lastForSrc.tax_cents != null
                          ? (lastForSrc.tax_cents / 100).toFixed(2)
                          : '',
                      deductions:
                        lastForSrc.deductions_cents != null
                          ? (lastForSrc.deductions_cents / 100).toFixed(2)
                          : '',
                      reimbursement: '',
                      hours: lastForSrc.hours != null ? String(lastForSrc.hours) : '',
                    }));
                  }}
                />
              </div>
            );
          })() : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DateInput
              label="Date paid"
              value={
                /^\d{4}-\d{2}-\d{2}$/.test(payForm.paid_on)
                  ? (payForm.paid_on as ComponentProps<typeof DateInput>['value'])
                  : undefined
              }
              onChange={(val) => setPayForm((f) => ({ ...f, paid_on: val ?? '' }))}
              isRequired
            />
            <TextInput
              label="Hours worked"
              htmlName="hours"
              inputMode="decimal"
              enterKeyHint="next"
              autoComplete="off"
              placeholder="e.g. 80"
              value={payForm.hours}
              onChange={(val) => setPayForm((f) => ({ ...f, hours: val }))}
              isOptional
            />
          </div>

          {Number.isFinite(hoursNum) && hoursNum > 0 && Number.isFinite(netNum) && netNum > 0 ? (
            <Text as="p" type="supporting" color="secondary" hasTabularNumbers>
              Effective rate:{' '}
              <strong className="font-medium text-[var(--color-text-primary)]">
                {formatDollars(netNum / hoursNum)}/h net
              </strong>
              {Number.isFinite(grossNum) && grossNum >= earnedNetNum
                ? ` · ${formatDollars(grossNum / hoursNum)}/h gross`
                : null}
            </Text>
          ) : null}

          <TextInput
            label="Note"
            htmlName="note"
            enterKeyHint="done"
            autoComplete="off"
            placeholder="Holiday pay, bonus, tips…"
            value={payForm.note}
            onChange={(val) => setPayForm((f) => ({ ...f, note: val.slice(0, 200) }))}
            isOptional
          />

          <SessionErrorBanner error={payErr} sessionExpired={sessionExpired} />

          {staleSplitPaychequeId ? (
            <div
              role="status"
              className="rounded-[var(--radius-container,10px)] border border-[var(--color-border-emphasized)] bg-[var(--color-background-muted)] p-3 flex flex-col gap-2"
            >
              <Text as="p" type="supporting" weight="medium">
                Paycheque saved. Completed transfer splits were preserved — recalculate with current rules?
              </Text>
              <HStack gap={2} wrap="wrap">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  label="Keep existing"
                  isDisabled={pending !== null}
                  onClick={closePaychequeDialog}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  label={pending === 'recalc' ? 'Recalculating…' : 'Recalculate split'}
                  isLoading={pending === 'recalc'}
                  isDisabled={pending !== null && pending !== 'recalc'}
                  onClick={() => void handleRecalculateSplits()}
                />
              </HStack>
            </div>
          ) : null}
          </VStack>
        </div>

        <Divider />

        <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
          {payForm.id ? (
            <Button
              type="button"
              variant="destructive"
              label={pending === 'delete' ? 'Deleting…' : 'Delete paycheque'}
              isLoading={pending === 'delete'}
              isDisabled={pending !== null && pending !== 'delete'}
              onClick={() => void deletePay()}
            />
          ) : (
            <span />
          )}
          <HStack gap={2} wrap="wrap">
            <Button
              type="button"
              variant="secondary"
              label="Cancel"
              isDisabled={pending !== null}
              onClick={closePaychequeDialog}
            />
            {!payForm.id ? (
              <Button
                type="button"
                variant="secondary"
                label={pending === 'save-another' ? 'Saving…' : 'Save & add another'}
                isLoading={pending === 'save-another'}
                isDisabled={(pending !== null && pending !== 'save-another') || chipSources.length === 0}
                onClick={() => void handleSave(true)}
              />
            ) : null}
            <Button
              type="submit"
              variant="primary"
              label={pending === 'save' ? 'Saving…' : 'Save paycheque'}
              isLoading={pending === 'save'}
              isDisabled={(pending !== null && pending !== 'save') || chipSources.length === 0}
            />
          </HStack>
        </HStack>
      </form>
    </Dialog>
  );
}
