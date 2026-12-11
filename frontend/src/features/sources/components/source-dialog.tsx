'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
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
import { plural, SOURCE_COLORS, withYearQuery } from '@/lib/utils';
import { deleteSourceAction } from '../actions/delete-source';
import { deleteSourceAliasAction, mergeSourceAction } from '../actions/merge-source';
import { saveSourceAction } from '../actions/save-source';
import type { PaySchedule, Source, SourceKind } from '@/types/payday';

type SourceAlias = { id: number; raw_name: string };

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

export function SourceDialog({
  sources,
  paychequeCounts = {},
}: {
  sources: Source[];
  paychequeCounts?: Record<number, number>;
}) {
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
  const [pending, setPending] = useState<'save' | 'delete' | 'archive' | 'merge' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [aliases, setAliases] = useState<SourceAlias[] | null>(null);
  const [aliasErr, setAliasErr] = useState('');
  const [removingAliasId, setRemovingAliasId] = useState<number | null>(null);
  const [mergeOpen, setMergeOpen] = useState(false);
  const [mergeTarget, setMergeTarget] = useState('');
  const [keepAlias, setKeepAlias] = useState(true);
  const [confirmMerge, setConfirmMerge] = useState(false);

  const original = sourceRequest?.source ?? null;
  const usedBy = original ? (paychequeCounts[original.id] ?? 0) : 0;
  const mergeTargetSource = sources.find((s) => s.id === Number(mergeTarget));
  const mergeOptions = sources
    .filter((s) => s.id !== original?.id)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((s) => ({ value: String(s.id), label: s.archived ? `${s.name} (archived)` : s.name }));

  useEffect(() => {
    const id = sourceRequest?.source?.id;
    setAliases(null);
    setAliasErr('');
    setMergeOpen(false);
    setMergeTarget('');
    setKeepAlias(true);
    setConfirmMerge(false);
    if (!id) return;
    const controller = new AbortController();
    fetch(`/api/sources/${id}/aliases`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setAliases((await res.json()) as SourceAlias[]);
      })
      .catch((e: Error) => {
        if (e.name === 'AbortError') return;
        setAliasErr("Couldn't load import names.");
        setAliases([]);
      });
    return () => controller.abort();
  }, [sourceRequest]);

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
        const year = new URLSearchParams(window.location.search).get('year');
        router.push(withYearQuery('/sources', year));
      }
    } catch (err) {
      setSrcErr(err instanceof Error ? err.message : 'Failed to delete source');
      setConfirmDelete(false);
    } finally {
      setPending(null);
    }
  }

  async function archiveSrc() {
    if (!original || !srcForm.id || pending) return;
    setSrcErr('');
    setSessionExpired(false);
    setPending('archive');
    try {
      const res = await saveSourceAction({
        id: original.id,
        name: original.name,
        kind: original.kind,
        color: original.color,
        archived: true,
        is_tax_withheld: original.is_tax_withheld,
        tax_reserve_percent: String((original.tax_reserve_bps ?? 0) / 100),
        pay_schedule: original.pay_schedule ?? 'auto',
      });
      if (!res.success) {
        setSrcErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        return;
      }
      closeSourceDialog();
      toast(`Archived ${original.name}`);
    } catch (err) {
      setSrcErr(err instanceof Error ? err.message : 'Failed to archive source');
    } finally {
      setPending(null);
    }
  }

  async function mergeSrc() {
    if (!original || !mergeTargetSource || pending) return;
    setSrcErr('');
    setSessionExpired(false);
    setPending('merge');
    try {
      const res = await mergeSourceAction({
        id: original.id,
        target_source_id: mergeTargetSource.id,
        keep_name_as_alias: keepAlias,
      });
      if (!res.success) {
        setSrcErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        setConfirmMerge(false);
        return;
      }
      const stale = res.data?.splits_stale_count ?? 0;
      setConfirmMerge(false);
      closeSourceDialog();
      toast(
        `Merged ${original.name} into ${mergeTargetSource.name}` +
          (stale > 0
            ? `. ${plural(stale, 'paycheque')} kept ${stale === 1 ? 'its' : 'their'} split because transfers were already marked moved.`
            : '')
      );
      if (pathname === `/sources/${original.id}`) {
        const year = new URLSearchParams(window.location.search).get('year');
        router.push(withYearQuery(`/sources/${mergeTargetSource.id}`, year));
      }
    } catch (err) {
      setSrcErr(err instanceof Error ? err.message : "Couldn't merge these sources.");
      setConfirmMerge(false);
    } finally {
      setPending(null);
    }
  }

  async function removeAlias(alias: SourceAlias) {
    if (removingAliasId !== null) return;
    setSrcErr('');
    setSessionExpired(false);
    setRemovingAliasId(alias.id);
    try {
      const res = await deleteSourceAliasAction({ id: alias.id });
      if (!res.success) {
        setSrcErr(res.error);
        setSessionExpired(Boolean(res.sessionExpired));
        return;
      }
      setAliases((prev) => prev?.filter((a) => a.id !== alias.id) ?? prev);
      toast(`Removed import name ${alias.raw_name}`);
    } catch (err) {
      setSrcErr(err instanceof Error ? err.message : "Couldn't remove this import name.");
    } finally {
      setRemovingAliasId(null);
    }
  }

  return (
    <>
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

          {original ? (
            <>
              <Divider />
              <VStack gap={2}>
                <Text type="label" weight="semibold">
                  Import names
                </Text>
                <Text as="p" type="supporting" color="secondary">
                  Names from imported files that ChequeMate files under this source.
                </Text>
                {aliases === null ? (
                  <Text as="p" type="supporting" color="secondary">
                    Loading import names…
                  </Text>
                ) : aliases.length === 0 ? (
                  <Text as="p" type="supporting" color="secondary">
                    {aliasErr ||
                      'None yet. ChequeMate learns these when you correct a source name during import.'}
                  </Text>
                ) : (
                  <ul className="flex flex-wrap gap-1.5">
                    {aliases.map((a) => (
                      <li
                        key={a.id}
                        className="inline-flex items-center gap-1 h-8 [@media(pointer:coarse)]:h-11 pl-3 pr-1 rounded-full border border-[var(--color-border)] bg-[var(--color-background-muted)] text-[13px] text-[var(--color-text-primary)]"
                      >
                        <span className="max-w-[220px] truncate">{a.raw_name}</span>
                        <button
                          type="button"
                          aria-label={`Remove import name ${a.raw_name}`}
                          disabled={removingAliasId !== null}
                          onClick={() => void removeAlias(a)}
                          className="inline-flex items-center justify-center size-6 [@media(pointer:coarse)]:size-9 rounded-full cursor-pointer text-[var(--color-text-secondary)] hover:bg-[var(--color-background-surface)] hover:text-[var(--color-text-primary)] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
                        >
                          <XMarkIcon className="size-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </VStack>

              {usedBy > 0 || mergeOptions.length > 0 ? (
                <VStack
                  gap={3}
                  padding={3}
                  className="rounded-[var(--radius-container,12px)] border border-[var(--color-border)] bg-[var(--color-background-muted)]"
                >
                  <Text as="p" type="supporting" hasTabularNumbers>
                    {usedBy > 0
                      ? `${plural(usedBy, 'paycheque')} ${usedBy === 1 ? 'uses' : 'use'} this source, so it can't be deleted. Archive it to hide it from quick add, or merge it into another source.`
                      : 'Archive this source to hide it from quick add, or merge its allocation rules and import names into another source.'}
                  </Text>
                  <HStack gap={2} wrap="wrap">
                    {!original.archived ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        label={pending === 'archive' ? 'Archiving…' : 'Archive'}
                        isLoading={pending === 'archive'}
                        isDisabled={pending !== null}
                        onClick={() => void archiveSrc()}
                      />
                    ) : null}
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      label="Merge into…"
                      aria-expanded={mergeOpen}
                      isDisabled={pending !== null || mergeOptions.length === 0}
                      onClick={() => setMergeOpen((v) => !v)}
                    />
                  </HStack>
                  {mergeOpen ? (
                    <VStack gap={2}>
                      <Selector
                        label="Merge into"
                        placeholder="Pick a source…"
                        options={mergeOptions}
                        hasClear
                        value={mergeTarget || null}
                        onChange={(val) => setMergeTarget(val ?? '')}
                      />
                      <CheckboxInput
                        label={`Keep “${original.name}” as an import name`}
                        value={keepAlias}
                        onChange={setKeepAlias}
                      />
                      <div>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          label="Merge"
                          isDisabled={!mergeTargetSource || pending !== null}
                          onClick={() => setConfirmMerge(true)}
                        />
                      </div>
                    </VStack>
                  ) : null}
                </VStack>
              ) : null}
            </>
          ) : null}

          <SessionErrorBanner error={srcErr} sessionExpired={sessionExpired} />
          </VStack>
        </div>

        <Divider />

        <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
          {srcForm.id && usedBy === 0 ? (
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

    <AlertDialog
      isOpen={confirmMerge}
      onOpenChange={(open) => {
        if (!open && pending !== 'merge') setConfirmMerge(false);
      }}
      title={`Merge ${original?.name ?? 'source'} into ${mergeTargetSource?.name ?? 'another source'}?`}
      description={`Moves ${plural(usedBy, 'paycheque')} and ${plural(
        aliases?.length ?? 0,
        'import name'
      )} to ${mergeTargetSource?.name ?? 'the other source'}, then deletes ${
        original?.name ?? 'this source'
      }. This can't be undone.`}
      cancelLabel="Cancel"
      actionLabel={pending === 'merge' ? 'Merging…' : 'Merge'}
      actionVariant="destructive"
      isActionLoading={pending === 'merge'}
      onAction={() => void mergeSrc()}
    />
    </>
  );
}
