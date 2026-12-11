'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { HStack } from '@astryxdesign/core/HStack';
import { Selector } from '@astryxdesign/core/Selector';
import { Switch } from '@astryxdesign/core/Switch';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { useDialogs } from '@/components/ui/dialog-provider';
import {
  createImportLogAction,
  pruneImportLogsAction,
  updateImportLogAction,
} from '../actions/import-log-actions';
import type { ImportPipelineLogSummary } from '../types/import-log-types';

export interface SimpleUserOption {
  id: number;
  email: string;
  name: string;
}

export function ImportLogFormDialog({
  isOpen,
  editingLog,
  users = [],
  onOpenChange,
  onSaved,
}: {
  isOpen: boolean;
  editingLog: ImportPipelineLogSummary | null;
  users?: SimpleUserOption[];
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const { toast } = useDialogs();
  const isEdit = editingLog !== null;

  const [userId, setUserId] = useState('');
  const [stage, setStage] = useState<'parse' | 'import'>('parse');
  const [status, setStatus] = useState<'ok' | 'error'>('ok');
  const [filename, setFilename] = useState('');
  const [parserUsed, setParserUsed] = useState('');
  const [ocrRuntime, setOcrRuntime] = useState('');
  const [visionModel, setVisionModel] = useState('');
  const [usedLlmFallback, setUsedLlmFallback] = useState(false);
  const [durationMs, setDurationMs] = useState('0');
  const [rowCount, setRowCount] = useState('0');
  const [warningCount, setWarningCount] = useState('0');
  const [errorMessage, setErrorMessage] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setPending(false);
    if (editingLog) {
      setUserId(String(editingLog.user_id));
      setStage(editingLog.stage);
      setStatus(editingLog.status);
      setFilename(editingLog.filename ?? '');
      setParserUsed(editingLog.parser_used ?? '');
      setOcrRuntime(editingLog.ocr_runtime ?? '');
      setVisionModel(editingLog.vision_model ?? '');
      setUsedLlmFallback(editingLog.used_llm_fallback);
      setDurationMs(String(editingLog.duration_ms));
      setRowCount(String(editingLog.row_count));
      setWarningCount(String(editingLog.warning_count));
      setErrorMessage(editingLog.error_message ?? '');
    } else {
      setUserId(users[0] ? String(users[0].id) : '');
      setStage('parse');
      setStatus('ok');
      setFilename('');
      setParserUsed('');
      setOcrRuntime('docker');
      setVisionModel('');
      setUsedLlmFallback(false);
      setDurationMs('0');
      setRowCount('1');
      setWarningCount('0');
      setErrorMessage('');
    }
  }, [isOpen, editingLog, users]);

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
      stage,
      status,
      filename,
      parser_used: parserUsed || null,
      ocr_runtime: ocrRuntime,
      vision_model: visionModel,
      used_llm_fallback: usedLlmFallback,
      duration_ms: durationMs,
      row_count: rowCount,
      warning_count: warningCount,
      error_message: errorMessage,
    };

    const res = isEdit
      ? await updateImportLogAction(editingLog.id, payload)
      : await createImportLogAction(payload);
    setPending(false);

    if (!res.success) {
      setError(res.error);
      return;
    }

    toast(isEdit ? 'Import log updated' : 'Import log added');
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
          title={isEdit ? `Edit import log #${editingLog.id}` : 'Add import log'}
          subtitle={
            isEdit
              ? editingLog.user_email || `User #${editingLog.user_id}`
              : 'Record a manual import pipeline entry.'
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
              <Selector
                label="Stage"
                options={[
                  { value: 'parse', label: 'Parse' },
                  { value: 'import', label: 'Import' },
                ]}
                value={stage}
                onChange={(v) => setStage((v as 'parse' | 'import') || 'parse')}
                width="100%"
              />
              <Selector
                label="Status"
                options={[
                  { value: 'ok', label: 'OK' },
                  { value: 'error', label: 'Error' },
                ]}
                value={status}
                onChange={(v) => setStatus((v as 'ok' | 'error') || 'ok')}
                width="100%"
              />
            </div>

            <TextInput
              label="Filename"
              value={filename}
              onChange={setFilename}
              placeholder="paystub_2026-11.pdf"
              isOptional
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Selector
                label="Parser"
                options={[
                  { value: '', label: 'None' },
                  { value: 'vision', label: 'Vision AI' },
                  { value: 'pdf_text', label: 'PDF text' },
                  { value: 'ocr', label: 'OCR scan' },
                  { value: 'tabular', label: 'Spreadsheet' },
                ]}
                value={parserUsed}
                onChange={(v) => setParserUsed(v ?? '')}
                width="100%"
              />
              <TextInput
                label="OCR runtime"
                value={ocrRuntime}
                onChange={setOcrRuntime}
                placeholder="docker or local"
                isOptional
              />
            </div>

            <TextInput
              label="Vision model"
              value={visionModel}
              onChange={setVisionModel}
              placeholder="qwen3-vl:4b-instruct"
              isOptional
            />

            <div className="grid grid-cols-3 gap-3">
              <TextInput
                label="Rows"
                inputMode="numeric"
                value={rowCount}
                onChange={setRowCount}
              />
              <TextInput
                label="Warnings"
                inputMode="numeric"
                value={warningCount}
                onChange={setWarningCount}
              />
              <TextInput
                label="Duration (ms)"
                inputMode="numeric"
                value={durationMs}
                onChange={setDurationMs}
              />
            </div>

            <Switch
              label="Used local CPU LLM fallback"
              value={usedLlmFallback}
              onChange={setUsedLlmFallback}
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
            label={pending ? 'Saving…' : isEdit ? 'Save log' : 'Add log'}
            isLoading={pending}
          />
        </HStack>
      </form>
    </Dialog>
  );
}

export function PruneImportLogsDialog({
  isOpen,
  users = [],
  onOpenChange,
  onPruned,
}: {
  isOpen: boolean;
  users?: SimpleUserOption[];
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
    const res = await pruneImportLogsAction({
      older_than_days: olderThanDays,
      status: status || null,
      user_id: userId ? Number(userId) : null,
    });
    setPending(false);
    if (!res.success) {
      setError(res.error);
      return;
    }
    toast(`Pruned ${res.data?.deleted_count ?? 0} import log(s)`);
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
          title="Prune import logs"
          subtitle="Permanently delete older import pipeline logs matching your criteria."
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
              { value: 'ok', label: 'OK only' },
              { value: 'error', label: 'Errors only' },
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
            label={pending ? 'Pruning…' : 'Prune logs'}
            isLoading={pending}
          />
        </HStack>
      </form>
    </Dialog>
  );
}
