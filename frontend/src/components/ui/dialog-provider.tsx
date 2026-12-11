'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { Button } from '@astryxdesign/core/Button';
import { useToast } from '@astryxdesign/core/Toast';
import { loginHrefWithNext } from '@/lib/auth-redirect';
import type { Paycheque, Source, UserRole } from '@/types/payday';

export interface PaychequePrefill {
  sourceId?: number;
  amountCents?: number;
  paidOn?: string;
  grossCents?: number | null;
  taxCents?: number | null;
  deductionsCents?: number | null;
  hours?: number | null;
}

interface PaychequeDialogRequest {
  paycheque?: Paycheque | null;
  forceSourceId?: number | null;
  prefill?: PaychequePrefill | null;
}

interface SourceDialogRequest {
  source?: Source | null;
  onCreated?: (newSourceId: number) => void;
}

interface DialogContextValue {
  userRole: UserRole | null;
  paychequeRequest: PaychequeDialogRequest | null;
  sourceRequest: SourceDialogRequest | null;
  accountDialogOpen: boolean;
  importDialogOpen: boolean;
  openPaychequeDialog: (
    paycheque?: Paycheque | null,
    forceSourceId?: number | null,
    prefill?: PaychequePrefill | null
  ) => void;
  closePaychequeDialog: () => void;
  openSourceDialog: (source?: Source | null, onCreated?: (newSourceId: number) => void) => void;
  closeSourceDialog: () => void;
  openAccountDialog: () => void;
  closeAccountDialog: () => void;
  openImportDialog: () => void;
  closeImportDialog: () => void;
  toast: (msg: string, undo?: () => Promise<void>) => void;
  errorToast: (msg: string, sessionExpired?: boolean) => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

export function DialogProvider({
  userRole = null,
  children,
}: {
  userRole?: UserRole | null;
  children: ReactNode;
}) {
  const showToast = useToast();
  const [paychequeRequest, setPaychequeRequest] = useState<PaychequeDialogRequest | null>(null);
  const [sourceRequest, setSourceRequest] = useState<SourceDialogRequest | null>(null);
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);

  const toast = useCallback(
    (msg: string, undo?: () => Promise<void>) => {
      let dismiss: (() => void) | undefined;
      dismiss = showToast({
        body: msg,
        autoHideDuration: undo ? 7000 : 3500,
        endContent: undo ? (
          <Button
            variant="ghost"
            size="sm"
            label="Undo"
            onClick={() => {
              dismiss?.();
              undo().catch((err: Error) => {
                showToast({ body: err.message, type: 'error' });
              });
            }}
          />
        ) : undefined,
      });
    },
    [showToast]
  );

  const errorToast = useCallback(
    (msg: string, sessionExpired = false) => {
      let dismiss: (() => void) | undefined;
      const loginHref =
        typeof window !== 'undefined'
          ? loginHrefWithNext(`${window.location.pathname}${window.location.search}`)
          : '/login';
      dismiss = showToast({
        body: msg,
        type: 'error',
        autoHideDuration: sessionExpired ? 8000 : 4500,
        endContent: sessionExpired ? (
          <Button
            variant="ghost"
            size="sm"
            label="Sign in again"
            onClick={() => {
              dismiss?.();
              window.location.assign(loginHref);
            }}
          />
        ) : undefined,
      });
    },
    [showToast]
  );

  const openPaychequeDialog = useCallback(
    (
      paycheque: Paycheque | null = null,
      forceSourceId: number | null = null,
      prefill: PaychequePrefill | null = null
    ) => {
      setPaychequeRequest({ paycheque, forceSourceId, prefill });
    },
    []
  );

  const closePaychequeDialog = useCallback(() => {
    setPaychequeRequest(null);
  }, []);

  const openSourceDialog = useCallback(
    (source: Source | null = null, onCreated?: (newSourceId: number) => void) => {
      setSourceRequest({ source, onCreated });
    },
    []
  );

  const closeSourceDialog = useCallback(() => {
    setSourceRequest(null);
  }, []);

  const openAccountDialog = useCallback(() => {
    setAccountDialogOpen(true);
  }, []);

  const closeAccountDialog = useCallback(() => {
    setAccountDialogOpen(false);
  }, []);

  const openImportDialog = useCallback(() => setImportDialogOpen(true), []);
  const closeImportDialog = useCallback(() => setImportDialogOpen(false), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        e.key.toLowerCase() === 'n' &&
        !e.shiftKey &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !document.querySelector('dialog[open], [role="dialog"]') &&
        !target?.closest('input, select, textarea, [contenteditable="true"]')
      ) {
        e.preventDefault();
        openPaychequeDialog();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [openPaychequeDialog]);

  return (
    <DialogContext.Provider
      value={{
        userRole,
        paychequeRequest,
        sourceRequest,
        accountDialogOpen,
        importDialogOpen,
        openPaychequeDialog,
        closePaychequeDialog,
        openSourceDialog,
        closeSourceDialog,
        openAccountDialog,
        closeAccountDialog,
        openImportDialog,
        closeImportDialog,
        toast,
        errorToast,
      }}
    >
      {children}
    </DialogContext.Provider>
  );
}

export function useDialogs(): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error('useDialogs must be used within a DialogProvider');
  }
  return ctx;
}
