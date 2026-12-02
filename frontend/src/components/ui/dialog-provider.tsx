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
import type { Paycheque, Source } from '@/types/payday';

export interface PaychequePrefill {
  sourceId?: number;
  amountCents?: number;
  paidOn?: string;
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
  paychequeRequest: PaychequeDialogRequest | null;
  sourceRequest: SourceDialogRequest | null;
  accountDialogOpen: boolean;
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
  toast: (msg: string, undo?: () => Promise<void>) => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

export function DialogProvider({ children }: { children: ReactNode }) {
  const showToast = useToast();
  const [paychequeRequest, setPaychequeRequest] = useState<PaychequeDialogRequest | null>(null);
  const [sourceRequest, setSourceRequest] = useState<SourceDialogRequest | null>(null);
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);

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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        e.key.toLowerCase() === 'n' &&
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
        paychequeRequest,
        sourceRequest,
        accountDialogOpen,
        openPaychequeDialog,
        closePaychequeDialog,
        openSourceDialog,
        closeSourceDialog,
        openAccountDialog,
        closeAccountDialog,
        toast,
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
