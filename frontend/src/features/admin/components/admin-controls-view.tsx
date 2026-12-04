'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { HStack } from '@astryxdesign/core/HStack';
import { Selector } from '@astryxdesign/core/Selector';
import { Switch } from '@astryxdesign/core/Switch';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { VStack } from '@astryxdesign/core/VStack';
import { PageHeader } from '@/components/layout/page-header';
import { useDialogs } from '@/components/ui/dialog-provider';
import { PruneBatchLogsDialog } from '@/features/benchmark/components/batch-log-dialogs';
import { PruneImportLogsDialog } from '@/features/paycheques/components/import-log-dialogs';
import { formatUtcTimestamp } from '@/lib/utils';
import {
  resetAdminConfigAction,
  revokeAllNonAdminSessionsAction,
  updateAdminConfigAction,
} from '../actions/admin-actions';
import type { AdminAppConfigResponse } from '../types/admin-types';

interface SimpleUserOption {
  id: number;
  email: string;
  name: string;
}

export function AdminControlsView({
  initialConfig,
  environment,
  users = [],
}: {
  initialConfig: AdminAppConfigResponse;
  environment: string;
  users?: SimpleUserOption[];
}) {
  const router = useRouter();
  const { toast } = useDialogs();
  const [, startTransition] = useTransition();

  const cfg = initialConfig.config;
  const [allowRegistration, setAllowRegistration] = useState(cfg.allow_registration);
  const [enableDemoLogin, setEnableDemoLogin] = useState(cfg.enable_demo_login);
  const [maintenanceMode, setMaintenanceMode] = useState(cfg.maintenance_mode);
  const [maintenanceMessage, setMaintenanceMessage] = useState(cfg.maintenance_message);
  const [announcementEnabled, setAnnouncementEnabled] = useState(cfg.announcement_enabled);
  const [announcementText, setAnnouncementText] = useState(cfg.announcement_text);
  const [announcementStatus, setAnnouncementStatus] = useState<
    'info' | 'warning' | 'error' | 'success'
  >(cfg.announcement_status);
  const [ocrRuntime, setOcrRuntime] = useState<'docker' | 'local'>(cfg.ocr_runtime);
  const [visionModelName, setVisionModelName] = useState(cfg.vision_model_name);
  const [visionTimeoutSeconds, setVisionTimeoutSeconds] = useState(
    String(cfg.vision_timeout_seconds)
  );
  const [maxUploadMb, setMaxUploadMb] = useState(String(cfg.max_upload_mb));
  const [warnDollars, setWarnDollars] = useState(
    String((cfg.max_single_paycheque_warn_cents / 100).toFixed(0))
  );

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [revoking, setRevoking] = useState(false);
  const [pruneImportOpen, setPruneImportOpen] = useState(false);
  const [pruneBatchOpen, setPruneBatchOpen] = useState(false);

  function syncFromResponse(next: AdminAppConfigResponse) {
    const c = next.config;
    setAllowRegistration(c.allow_registration);
    setEnableDemoLogin(c.enable_demo_login);
    setMaintenanceMode(c.maintenance_mode);
    setMaintenanceMessage(c.maintenance_message);
    setAnnouncementEnabled(c.announcement_enabled);
    setAnnouncementText(c.announcement_text);
    setAnnouncementStatus(c.announcement_status);
    setOcrRuntime(c.ocr_runtime);
    setVisionModelName(c.vision_model_name);
    setVisionTimeoutSeconds(String(c.vision_timeout_seconds));
    setMaxUploadMb(String(c.max_upload_mb));
    setWarnDollars(String((c.max_single_paycheque_warn_cents / 100).toFixed(0)));
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    setError('');
    const parsedDollars = Number(warnDollars);
    if (!Number.isFinite(parsedDollars) || parsedDollars < 1) {
      setError('Outlier warning threshold must be at least $1.');
      return;
    }

    setSaving(true);
    const res = await updateAdminConfigAction({
      allow_registration: allowRegistration,
      enable_demo_login: enableDemoLogin,
      maintenance_mode: maintenanceMode,
      maintenance_message: maintenanceMessage,
      announcement_enabled: announcementEnabled,
      announcement_text: announcementText,
      announcement_status: announcementStatus,
      ocr_runtime: ocrRuntime,
      vision_model_name: visionModelName,
      vision_timeout_seconds: visionTimeoutSeconds,
      max_upload_mb: maxUploadMb,
      max_single_paycheque_warn_cents: Math.round(parsedDollars * 100),
    });
    setSaving(false);

    if (!res.success || !res.data) {
      setError(res.success ? 'Update failed.' : res.error);
      return;
    }

    syncFromResponse(res.data);
    toast('App controls saved');
    startTransition(() => router.refresh());
  }

  async function handleReset() {
    if (resetting) return;
    setResetting(true);
    const res = await resetAdminConfigAction();
    setResetting(false);
    if (!res.success || !res.data) {
      toast(res.success ? 'Reset failed.' : res.error);
      return;
    }
    syncFromResponse(res.data);
    setResetOpen(false);
    toast('App controls reset to defaults');
    startTransition(() => router.refresh());
  }

  async function handleRevokeAll() {
    if (revoking) return;
    setRevoking(true);
    const res = await revokeAllNonAdminSessionsAction();
    setRevoking(false);
    if (!res.success) {
      toast(res.error);
      return;
    }
    setRevokeOpen(false);
    toast(`Signed out ${res.data?.revoked_users_count ?? 0} non-admin account(s)`);
    startTransition(() => router.refresh());
  }

  return (
    <section>
      <PageHeader
        title="App controls"
        subtitle="Toggle access flags, maintenance mode, global announcements, and runtime AI pipeline overrides."
        actions={
          <>
            {initialConfig.overrides.length > 0 ? (
              <Badge variant="info" label={`${initialConfig.overrides.length} active override(s)`} />
            ) : (
              <Badge variant="neutral" label="Using environment defaults" />
            )}
            <Button
              type="button"
              variant="secondary"
              label="Reset to defaults"
              onClick={() => setResetOpen(true)}
            />
          </>
        }
      />

      {initialConfig.updated_at ? (
        <Text as="p" type="supporting" color="secondary" size="sm" className="mb-4">
          Last updated <span className="num">{formatUtcTimestamp(initialConfig.updated_at)}</span>
          {initialConfig.updated_by_email ? ` by ${initialConfig.updated_by_email}` : ''}
        </Text>
      ) : null}

      <form onSubmit={handleSave} noValidate className="grid gap-4">
        <Card padding={5}>
          <Heading level={2} weight="semibold" className="mb-4">
            Access & availability
          </Heading>
          <VStack gap={4}>
            <Switch
              label="Allow new account registration"
              description="When off, public email and Google sign-ups are paused while existing users can still sign in."
              value={allowRegistration}
              onChange={setAllowRegistration}
            />
            <Switch
              label="Enable demo login button"
              description={
                environment === 'local'
                  ? 'Shows the one-click demo login button on /login.'
                  : 'Demo login is only available when ENVIRONMENT=local.'
              }
              value={enableDemoLogin}
              isDisabled={environment !== 'local'}
              onChange={setEnableDemoLogin}
            />
            <Switch
              label="Maintenance mode"
              description="Blocks all non-admin accounts across the UI and API with a 503 maintenance screen."
              value={maintenanceMode}
              onChange={setMaintenanceMode}
            />
            <TextInput
              label="Maintenance notice"
              value={maintenanceMessage}
              onChange={setMaintenanceMessage}
              placeholder="ChequeMate is undergoing scheduled maintenance."
              isOptional
            />
          </VStack>
        </Card>

        <Card padding={5}>
          <Heading level={2} weight="semibold" className="mb-4">
            Global announcement banner
          </Heading>
          <VStack gap={4}>
            <Switch
              label="Show announcement banner"
              description="Displays a dismissible top banner across all signed-in sessions."
              value={announcementEnabled}
              onChange={setAnnouncementEnabled}
            />
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4">
                <Selector
                  label="Severity"
                  options={[
                    { value: 'info', label: 'Info' },
                    { value: 'success', label: 'Success' },
                    { value: 'warning', label: 'Warning' },
                    { value: 'error', label: 'Critical' },
                  ]}
                  value={announcementStatus}
                  onChange={(v) =>
                    setAnnouncementStatus((v as 'info' | 'warning' | 'error' | 'success') || 'info')
                  }
                  width="100%"
                />
              </div>
              <div className="sm:col-span-8">
                <TextInput
                  label="Banner message"
                  value={announcementText}
                  onChange={setAnnouncementText}
                  placeholder="Scheduled parser upgrade tonight at 11 PM EST."
                  isOptional
                />
              </div>
            </div>

            {announcementEnabled && announcementText.trim() ? (
              <div className="pt-1">
                <Text as="p" type="supporting" color="secondary" size="sm" className="mb-2">
                  Live preview
                </Text>
                <Banner status={announcementStatus} collapsible={false} title={announcementText} />
              </div>
            ) : null}
          </VStack>
        </Card>

        <Card padding={5}>
          <Heading level={2} weight="semibold" className="mb-4">
            Import & AI pipeline runtime
          </Heading>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Selector
              label="OCR runtime"
              options={[
                { value: 'docker', label: 'Docker (RapidOCR)' },
                { value: 'local', label: 'Local host (Vision AI)' },
              ]}
              value={ocrRuntime}
              onChange={(v) => setOcrRuntime((v as 'docker' | 'local') || 'docker')}
              width="100%"
            />
            <TextInput
              label="Vision model name"
              value={visionModelName}
              onChange={setVisionModelName}
              placeholder="qwen3-vl:4b-instruct"
              isRequired
            />
            <TextInput
              label="Vision timeout (seconds)"
              inputMode="decimal"
              value={visionTimeoutSeconds}
              onChange={setVisionTimeoutSeconds}
            />
            <TextInput
              label="Max upload size (MB)"
              inputMode="numeric"
              value={maxUploadMb}
              onChange={setMaxUploadMb}
            />
            <TextInput
              label="Outlier warning threshold ($)"
              description="Flags parsed paycheques above this net amount."
              inputMode="numeric"
              value={warnDollars}
              onChange={setWarnDollars}
            />
          </div>
        </Card>

        {error ? <Banner status="error" title={error} /> : null}

        <HStack gap={2} hAlign="end">
          <Button
            type="submit"
            variant="primary"
            label={saving ? 'Saving controls…' : 'Save app controls'}
            isLoading={saving}
          />
        </HStack>
      </form>

      <Card padding={5} className="mt-6">
        <Heading level={2} weight="semibold" className="mb-2">
          Security & maintenance operations
        </Heading>
        <Text as="p" type="supporting" color="secondary" className="mb-4">
          Run immediate cleanup or invalidate active user and developer sessions across the platform.
        </Text>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="secondary"
            label="Prune import logs"
            onClick={() => setPruneImportOpen(true)}
          />
          <Button
            type="button"
            variant="secondary"
            label="Prune batch logs"
            onClick={() => setPruneBatchOpen(true)}
          />
          <Button
            type="button"
            variant="destructive"
            label="Sign out all non-admin users"
            onClick={() => setRevokeOpen(true)}
          />
        </div>
      </Card>

      <PruneImportLogsDialog
        isOpen={pruneImportOpen}
        users={users}
        onOpenChange={setPruneImportOpen}
        onPruned={() => startTransition(() => router.refresh())}
      />

      <PruneBatchLogsDialog
        isOpen={pruneBatchOpen}
        users={users}
        onOpenChange={setPruneBatchOpen}
        onPruned={() => startTransition(() => router.refresh())}
      />

      <Dialog
        isOpen={resetOpen}
        onOpenChange={(open) => {
          if (!open && !resetting) setResetOpen(false);
        }}
        width={420}
        purpose="required"
        padding={5}
      >
        <div className="grid gap-4">
          <DialogHeader
            title="Reset app controls?"
            onOpenChange={(open) => {
              if (!open && !resetting) setResetOpen(false);
            }}
          />
          <Text as="p" color="secondary">
            Clears all database overrides and restores environment defaults for registration,
            maintenance mode, announcements, and pipeline limits.
          </Text>
          <Divider />
          <HStack gap={2} hAlign="end">
            <Button
              type="button"
              variant="secondary"
              label="Cancel"
              isDisabled={resetting}
              onClick={() => setResetOpen(false)}
            />
            <Button
              type="button"
              variant="destructive"
              label={resetting ? 'Resetting…' : 'Reset defaults'}
              isLoading={resetting}
              onClick={() => void handleReset()}
            />
          </HStack>
        </div>
      </Dialog>

      <Dialog
        isOpen={revokeOpen}
        onOpenChange={(open) => {
          if (!open && !revoking) setRevokeOpen(false);
        }}
        width={440}
        purpose="required"
        padding={5}
      >
        <div className="grid gap-4">
          <DialogHeader
            title="Sign out all non-admin users?"
            onOpenChange={(open) => {
              if (!open && !revoking) setRevokeOpen(false);
            }}
          />
          <Text as="p" color="secondary">
            Immediately invalidates every active session token for all USER and DEVELOPER accounts.
            Administrator sessions stay signed in.
          </Text>
          <Divider />
          <HStack gap={2} hAlign="end">
            <Button
              type="button"
              variant="secondary"
              label="Cancel"
              isDisabled={revoking}
              onClick={() => setRevokeOpen(false)}
            />
            <Button
              type="button"
              variant="destructive"
              label={revoking ? 'Revoking…' : 'Sign out non-admins'}
              isLoading={revoking}
              onClick={() => void handleRevokeAll()}
            />
          </HStack>
        </div>
      </Dialog>
    </section>
  );
}
