import { onMounted, onUnmounted } from 'vue';

/** Runs an action when a single letter is pressed, except while typing in a field. */
export function useShortcuts(shortcuts: Record<string, () => void>) {
  function onKeydown(event: KeyboardEvent) {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    if ((event.target as Element | null)?.closest?.('input, select, textarea')) return;
    shortcuts[event.key.toLowerCase()]?.();
  }

  onMounted(() => window.addEventListener('keydown', onKeydown));
  onUnmounted(() => window.removeEventListener('keydown', onKeydown));
}
