import { onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { errorMessage } from './http';

/** Loads data now and again every `intervalMs`, one request at a time. */
export function usePolling<T>(load: () => Promise<T>, intervalMs: number) {
  const data = shallowRef<T>();
  const error = ref('');
  let timer: number | undefined;
  let active = false;
  let latest = 0;

  async function refresh() {
    window.clearTimeout(timer);
    const current = ++latest;
    try {
      const result = await load();
      if (current !== latest) return; // a newer request has replaced this one
      data.value = result;
      error.value = '';
    } catch (cause) {
      if (current !== latest) return;
      error.value = errorMessage(cause);
    }
    if (active) timer = window.setTimeout(refresh, intervalMs);
  }

  onMounted(() => {
    active = true;
    void refresh();
  });

  onUnmounted(() => {
    active = false;
    latest++;
    window.clearTimeout(timer);
  });

  return { data, error, refresh };
}
