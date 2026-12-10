'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@astryxdesign/core/Button';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Selector } from '@astryxdesign/core/Selector';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useDialogs } from '@/components/ui/dialog-provider';
import { SessionErrorBanner } from '@/components/ui/session-error-banner';
import { SOURCE_COLORS } from '@/lib/utils';
import { deleteSourceAction } from '../actions/delete-source';
import { saveSourceAction } from '../actions/save-source';
import type { PaySchedule, Source, SourceKind } from '@/types/payday';

interface SourceFormState {
  id: number | null;
  name: string;
  kind: SourceKind;
  color: string;
  archived: boolean;
  is_tax_withheld: boolean;
  tax_reserve_percent: string;
  pay_schedule: PaySchedule;
}

const KIND_OPTIONS = [
  { value: 'job', label: 'Job' },
  { value: 'government', label: 'Government' },
  { value: 'other', label: 'Other' },
];

const SCHEDULE_OPTIONS = [
  { value: 'auto', label: 'Auto-detect from paycheques' },
  { value: 'weekly', label: 'Weekly (every 7 days)' },
  { value: 'biweekly', label: 'Bi-weekly (every 14 days)' },
  { value: 'semimonthly', label: 'Semi-monthly (1st & 15th / 15th & month-end)' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'irregular', label: 'Irregular / Ad-hoc' },
];

const TAX_TREATMENT_OPTIONS = [
  { value: 'withheld', label: 'Taxes withheld at source (T4 / W-2 / Government)' },
  { value: 'untaxed', label: 'Untaxed / Self-employed / Contractor (T4A / 1099)' },
];

export function SourceDialog({ sources }: { sources: Source[] }) {
  const { sourceRequest, closeSourceDialog, toast } = useDialogs();
  const pathname = usePathname();
  const router = useRouter();

  const [srcForm, setSrcForm] = useState<SourceFormState>({
    id: null,
    name: '',
    kind: 'job',
    color: SOURCE_COLORS[0],
    archived: false,
    is_tax_withheld: true,
    tax_reserve_percent: '25',
    pay_schedule: 'auto',
  });
  const [srcErr, setSrcErr] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const [pending, setPending] = useState<'save' | 'delete' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!sourceRequest) return;
    const s = sourceRequest.source;
    const nextColor =
      s?.color ??
      SOURCE_COLORS.find((c) => !sources.some((x) => x.color === c)) ??
      SOURCE_COLORS[0];

    setSrcErr('');
    setSessionExpired(false);
    setPending(null);
    setConfirmDelete(false);
    const isWithheld = s?.is_tax_withheld === undefined ? true : Boolean(s.is_tax_withheld);
    const reservePct =
      s?.tax_reserve_bps && s.tax_reserve_bps > 0
        ? String(+(s.tax_reserve_bps / 100).toFixed(2))
        : '25';
    setSrcForm({
      id: s ? s.id : null,
      name: s?.name ?? '',
      kind: s?.kind ?? 'job',
      color: nextColor,
      archived: Boolean(s?.archived),
      is_tax_withheld: isWithheld,
      tax_reserve_percent: isWithheld ? '0' : reservePct,
      pay_schedule: s?.pay_schedule ?? 'auto',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceRequest]);

  async function submitSrc(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    setSrcErr('');
    setSessionExpired(false);
    setPending('save');
    try {
      const res = await saveSourceAction(srcForm);
      if (!res.success) {
        setSrcErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        return;
      }
      const onCreated = sourceRequest?.onCreated;
      closeSourceDialog();
      toast(srcForm.id ? 'Source saved' : `Added ${srcForm.name}`);
      if (res.data?.id && onCreated) {
        onCreated(res.data.id);
      }
    } catch (err) {
      setSrcErr(err instanceof Error ? err.message : 'Failed to save source');
    } finally {
      setPending(null);
    }
  }

  async function deleteSrc() {
    if (!srcForm.id || pending) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    const deletedId = srcForm.id;
    setSrcErr('');
    setSessionExpired(false);
    setPending('delete');
    try {
      const res = await deleteSourceAction({ id: deletedId });
      if (!res.success) {
        setSrcErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        setConfirmDelete(false);
        return;
      }
      closeSourceDialog();
      toast('Source deleted');
      if (pathname === `/sources/${deletedId}`) {
        router.push('/sources');
      }
    } catch (err) {
      setSrcErr(err instanceof Error ? err.message : 'Failed to delete source');
      setConfirmDelete(false);
    } finally {
      setPending(null);
    }
  }

  return (
    <Dialog
      isOpen={Boolean(sourceRequest)}
      onOpenChange={(open) => {
        if (!open && pending === null) {
          setConfirmDelete(false);
          closeSourceDialog();
        }
      }}
      width={520}
      maxHeight="88dvh"
      purpose="form"
      padding={5}
    >
      <form onSubmit={submitSrc} className="flex flex-col flex-1 min-h-0 gap-4">
        <DialogHeader
          title={srcForm.id ? `Edit ${srcForm.name || 'source'}` : 'Add income source'}
          onOpenChange={(open) => {
            if (!open && pending === null) {
              setConfirmDelete(false);
              closeSourceDialog();
            }
          }}
        />

        <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 py-0.5">
          <VStack gap={4}>

          <TextInput
            label="Name"
            htmlName="name"
            autoComplete="off"
            enterKeyHint="next"
            placeholder="Employer or payer…"
            value={srcForm.name}
            onChange={(val) => setSrcForm((f) => ({ ...f, name: val.slice(0, 60) }))}
            isRequired
            hasAutoFocus
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <Selector
              label="Kind"
              htmlName="kind"
              options={KIND_OPTIONS}
              value={srcForm.kind}
              onChange={(val) => {
                if (val) setSrcForm((f) => ({ ...f, kind: val as SourceKind }));
              }}
            />
            <label className="grid gap-1.5 text-[14px] font-medium text-[var(--color-text-primary)] cursor-pointer">
              <span>Colour</span>
              <span className="flex items-center gap-2.5 h-[40px] [@media(pointer:coarse)]:h-[44px] px-2.5 rounded-[var(--radius-element,10px)] border border-[var(--color-border-emphasized)] bg-[var(--color-background-surface)] focus-within:outline-2 focus-within:outline-[var(--color-accent)] focus-within:outline-offset-2">
                <input
                  name="color"
                  type="color"
                  value={srcForm.color}
                  onChange={(e) => setSrcForm((f) => ({ ...f, color: e.target.value }))}
                  className="size-6 border-0 bg-transparent p-0 cursor-pointer focus-visible:outline-none"
                />
                <span className="num text-[13px] text-[var(--color-text-secondary)] uppercase">
                  {srcForm.color}
                </span>
              </span>
            </label>
          </div>

          <Selector
            label="Pay schedule"
            htmlName="pay_schedule"
            options={SCHEDULE_OPTIONS}
            value={srcForm.pay_schedule}
            onChange={(val) => {
              if (val) setSrcForm((f) => ({ ...f, pay_schedule: val as PaySchedule }));
            }}
          />

          <Selector
            label="Tax treatment"
            htmlName="tax_treatment"
            options={TAX_TREATMENT_OPTIONS}
            value={srcForm.is_tax_withheld ? 'withheld' : 'untaxed'}
            onChange={(val) => {
              const withheld = val === 'withheld';
              setSrcForm((f) => ({
                ...f,
                is_tax_withheld: withheld,
                tax_reserve_percent:
                  !withheld && (!f.tax_reserve_percent || f.tax_reserve_percent === '0')
                    ? '25'
                    : f.tax_reserve_percent,
              }));
            }}
          />

          {!srcForm.is_tax_withheld ? (
            <VStack
              gap={3}
              padding={3}
              className="rounded-[var(--radius-container,12px)] border border-[var(--color-border)] bg-[var(--color-background-muted)]"
            >
              <TextInput
                label="Recommended tax reserve (%)"
                htmlName="tax_reserve_percent"
                inputMode="decimal"
                enterKeyHint="done"
                autoComplete="off"
                value={srcForm.tax_reserve_percent}
                onChange={(val) => setSrcForm((f) => ({ ...f, tax_reserve_percent: val }))}
              />
              <HStack gap={1.5} wrap="wrap">
                {[15, 20, 25, 30].map((pct) => (
                  <Button
                    key={pct}
                    type="button"
                    size="sm"
                    variant={srcForm.tax_reserve_percent === String(pct) ? 'primary' : 'secondary'}
                    label={`${pct}%`}
                    onClick={() =>
                      setSrcForm((f) => ({ ...f, tax_reserve_percent: String(pct) }))
                    }
                  />
                ))}
              </HStack>
              <Text as="p" type="supporting" color="secondary">
                ChequeMate automatically calculates recommended tax set-aside and spendable pay on
                deposits from this source.
              </Text>
            </VStack>
          ) : null}

          <CheckboxInput
            label="Archived (finished job, hidden from quick add)"
            htmlName="archived"
            value={srcForm.archived}
            onChange={(checked) => setSrcForm((f) => ({ ...f, archived: checked }))}
          />

          <SessionErrorBanner error={srcErr} sessionExpired={sessionExpired} />
          </VStack>
        </div>

        <Divider />

        <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
          {srcForm.id ? (
            <Button
              type="button"
              variant="destructive"
              label={
                pending === 'delete'
                  ? 'Deleting…'
                  : confirmDelete
                    ? 'Confirm delete?'
                    : 'Delete source'
              }
              isLoading={pending === 'delete'}
              isDisabled={pending !== null && pending !== 'delete'}
              onClick={() => void deleteSrc()}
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
              onClick={() => {
                setConfirmDelete(false);
                closeSourceDialog();
              }}
            />
            <Button
              type="submit"
              variant="primary"
              label={pending === 'save' ? 'Saving…' : 'Save source'}
              isLoading={pending === 'save'}
              isDisabled={pending !== null && pending !== 'save'}
            />
          </HStack>
        </HStack>
      </form>
    </Dialog>
  );
}
