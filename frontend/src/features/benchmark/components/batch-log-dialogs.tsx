'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useDialogs } from '@/components/ui/dialog-provider';
import {
  createBatchLogAction,
  pruneBatchLogsAction,
  updateBatchLogAction,
} from '../actions/benchmark-actions';
import type { BenchmarkRunStatus, BenchmarkRunSummary } from '../types/benchmark-types';

export interface SimpleBatchUserOption {
  id: number;
  email: string;
  name: string;
}

export function BatchLogFormDialog({
  isOpen,
  editingRun,
  users = [],
  onOpenChange,
  onSaved,
}: {
  isOpen: boolean;
  editingRun: BenchmarkRunSummary | null;
  users?: SimpleBatchUserOption[];
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const { toast } = useDialogs();
  const isEdit = editingRun !== null;

  const [userId, setUserId] = useState('');
  const [status, setStatus] = useState<BenchmarkRunStatus>('ok');
  const [label, setLabel] = useState('');
  const [ocrRuntime, setOcrRuntime] = useState('docker');
  const [visionModel, setVisionModel] = useState('');
  const [sampleCount, setSampleCount] = useState('0');
  const [docsClean, setDocsClean] = useState('0');
  const [fieldTotal, setFieldTotal] = useState('0');
  const [fieldCorrect, setFieldCorrect] = useState('0');
  const [durationMs, setDurationMs] = useState('0');
  const [errorMessage, setErrorMessage] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setPending(false);
    if (editingRun) {
      setUserId(String(editingRun.user_id));
      setStatus(editingRun.status);
      setLabel(editingRun.label ?? '');
      setOcrRuntime(editingRun.ocr_runtime ?? '');
      setVisionModel(editingRun.vision_model ?? '');
      setSampleCount(String(editingRun.sample_count));
      setDocsClean(String(editingRun.docs_clean));
      setFieldTotal(String(editingRun.field_total));
      setFieldCorrect(String(editingRun.field_correct));
      setDurationMs(String(editingRun.duration_ms));
      setErrorMessage(editingRun.error_message ?? '');
    } else {
      setUserId(users[0] ? String(users[0].id) : '');
      setStatus('ok');
      setLabel('');
      setOcrRuntime('docker');
      setVisionModel('qwen3-vl:4b-instruct');
      setSampleCount('1');
      setDocsClean('1');
      setFieldTotal('5');
      setFieldCorrect('5');
      setDurationMs('0');
      setErrorMessage('');
    }
  }, [isOpen, editingRun, users]);

  const userOptions = users.map((u) => ({
    value: String(u.id),
    label: `${u.name} (${u.email})`,
  }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    setError('');
    setPending(true);

    const payload = {
      ...(isEdit ? {} : { user_id: userId ? Number(userId) : undefined }),
      status,
      label,
      ocr_runtime: ocrRuntime,
      vision_model: visionModel,
      sample_count: sampleCount,
      docs_clean: docsClean,
      field_total: fieldTotal,
      field_correct: fieldCorrect,
      duration_ms: durationMs,
      error_message: errorMessage,
    };

    const res = isEdit
      ? await updateBatchLogAction(editingRun.id, payload)
      : await createBatchLogAction(payload);
    setPending(false);

    if (!res.success) {
      setError(res.error);
      return;
    }

    toast(isEdit ? 'Batch log updated' : 'Batch log added');
    onOpenChange(false);
    onSaved();
  }

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!pending) onOpenChange(open);
      }}
      width={540}
      maxHeight="88dvh"
      purpose="form"
      padding={5}
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 min-h-0 gap-4">
        <DialogHeader
          title={isEdit ? `Edit batch log #${editingRun.id}` : 'Add batch log'}
          subtitle={
            isEdit
              ? editingRun.user_email || `User #${editingRun.user_id}`
              : 'Record a manual benchmark batch entry.'
          }
          onOpenChange={(open) => {
            if (!pending) onOpenChange(open);
          }}
        />

        <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 py-0.5">
          <VStack gap={3}>
            {!isEdit && userOptions.length > 0 ? (
              <Selector
                label="Owner account"
                options={userOptions}
                value={userId}
                onChange={(v) => setUserId(v ?? '')}
                width="100%"
              />
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextInput
                label="Label"
                value={label}
                onChange={setLabel}
                placeholder="qwen3-vl 4b eval"
                isOptional
              />
              <Selector
                label="Status"
                options={[
                  { value: 'ok', label: 'Finished' },
                  { value: 'running', label: 'Running' },
                  { value: 'error', label: 'Failed' },
                ]}
                value={status}
                onChange={(v) => setStatus((v as BenchmarkRunStatus) || 'ok')}
                width="100%"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextInput
                label="OCR runtime"
                value={ocrRuntime}
                onChange={setOcrRuntime}
                placeholder="docker or local"
                isOptional
              />
              <TextInput
                label="Vision model"
                value={visionModel}
                onChange={setVisionModel}
                placeholder="qwen3-vl:4b-instruct"
                isOptional
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <TextInput
                label="Samples"
                inputMode="numeric"
                value={sampleCount}
                onChange={setSampleCount}
              />
              <TextInput
                label="Clean files"
                inputMode="numeric"
                value={docsClean}
                onChange={setDocsClean}
              />
              <TextInput
                label="Fields total"
                inputMode="numeric"
                value={fieldTotal}
                onChange={setFieldTotal}
              />
              <TextInput
                label="Fields right"
                inputMode="numeric"
                value={fieldCorrect}
                onChange={setFieldCorrect}
              />
            </div>

            <TextInput
              label="Duration (ms)"
              inputMode="numeric"
              value={durationMs}
              onChange={setDurationMs}
            />

            <TextInput
              label="Error message"
              value={errorMessage}
              onChange={setErrorMessage}
              placeholder="Optional failure reason"
              isOptional
            />

            {error ? <Banner status="error" title={error} /> : null}
          </VStack>
        </div>

        <Divider />

        <HStack gap={2} hAlign="end">
          <Button
            type="button"
            variant="secondary"
            label="Cancel"
            isDisabled={pending}
            onClick={() => onOpenChange(false)}
          />
          <Button
            type="submit"
            variant="primary"
            label={pending ? 'Saving…' : isEdit ? 'Save batch' : 'Add batch'}
            isLoading={pending}
          />
        </HStack>
      </form>
    </Dialog>
  );
}

export function PruneBatchLogsDialog({
  isOpen,
  users = [],
  onOpenChange,
  onPruned,
}: {
  isOpen: boolean;
  users?: SimpleBatchUserOption[];
  onOpenChange: (open: boolean) => void;
  onPruned: () => void;
}) {
  const { toast } = useDialogs();
  const [olderThanDays, setOlderThanDays] = useState('30');
  const [status, setStatus] = useState('');
  const [userId, setUserId] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setOlderThanDays('30');
    setStatus('');
    setUserId('');
    setError('');
    setPending(false);
  }, [isOpen]);

  const userOptions = [
    { value: '', label: 'All users' },
    ...users.map((u) => ({ value: String(u.id), label: `${u.name} (${u.email})` })),
  ];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    setError('');
    setPending(true);
    const res = await pruneBatchLogsAction({
      older_than_days: olderThanDays,
      status: status || null,
      user_id: userId ? Number(userId) : null,
    });
    setPending(false);
    if (!res.success) {
      setError(res.error);
      return;
    }
    toast(`Pruned ${res.data?.deleted_count ?? 0} batch log(s)`);
    onOpenChange(false);
    onPruned();
  }

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!pending) onOpenChange(open);
      }}
      width={440}
      purpose="form"
      padding={5}
    >
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <DialogHeader
          title="Prune batch logs"
          subtitle="Permanently delete benchmark batches and their linked batch logs."
          onOpenChange={(open) => {
            if (!pending) onOpenChange(open);
          }}
        />
        <VStack gap={3}>
          <TextInput
            label="Older than (days)"
            description="Use 0 to match all ages."
            inputMode="numeric"
            value={olderThanDays}
            onChange={setOlderThanDays}
          />
          <Selector
            label="Status filter"
            options={[
              { value: '', label: 'All statuses' },
              { value: 'ok', label: 'Finished only' },
              { value: 'error', label: 'Failed only' },
              { value: 'running', label: 'Running only' },
            ]}
            value={status}
            onChange={(v) => setStatus(v ?? '')}
            width="100%"
          />
          {users.length > 0 ? (
            <Selector
              label="Account filter"
              options={userOptions}
              value={userId}
              onChange={(v) => setUserId(v ?? '')}
              width="100%"
            />
          ) : null}
          {error ? <Banner status="error" title={error} /> : null}
        </VStack>
        <Divider />
        <HStack gap={2} hAlign="end">
          <Button
            type="button"
            variant="secondary"
            label="Cancel"
            isDisabled={pending}
            onClick={() => onOpenChange(false)}
          />
          <Button
            type="submit"
            variant="destructive"
            label={pending ? 'Pruning…' : 'Prune batches'}
            isLoading={pending}
          />
        </HStack>
      </form>
    </Dialog>
  );
}
