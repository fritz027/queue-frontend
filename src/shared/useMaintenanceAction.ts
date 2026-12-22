import { ref } from 'vue';
import { ApiError, errorMessage } from './http';

/** Runs one change at a time on a Maintenance tab. A wrong PIN closes the screen. */
export function useMaintenanceAction(locked: (message: string) => void) {
  const error = ref('');
  const busy = ref(false);

  /** Gives back the reply, or undefined when it failed. */
  async function run<T>(action: () => Promise<T>): Promise<T | undefined> {
    if (busy.value) return undefined;
    busy.value = true;
    error.value = '';
    try {
      return await action();
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) locked(cause.message);
      error.value = errorMessage(cause);
      return undefined;
    } finally {
      busy.value = false;
    }
  }

  return { error, busy, run };
}

/** The ids after moving one row up (-1) or down (1). */
export function movedIds(rows: { id: number }[], index: number, step: number): number[] {
  const ids = rows.map((row) => row.id);
  const [id] = ids.splice(index, 1);
  ids.splice(index + step, 0, id!);
  return ids;
}

export const pinHeader = (pin: string) => ({ 'x-maintenance-pin': encodeURIComponent(pin) });
