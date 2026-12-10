import { SessionExpiredError } from '@/lib/errors';
import type { ActionState } from '@/types/payday';

export function actionError(err: unknown, fallback: string): ActionState<never> {
  if (err instanceof SessionExpiredError) {
    return { success: false, error: err.message, sessionExpired: true };
  }
  return {
    success: false,
    error: err instanceof Error ? err.message : fallback,
  };
}
