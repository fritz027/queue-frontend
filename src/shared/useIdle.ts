import { onMounted, onUnmounted } from 'vue';

const EVENTS = ['pointerdown', 'keydown'] as const;

/** Runs `action` when nobody has touched the screen or keyboard for a while. */
export function useIdle(milliseconds: () => number, action: () => void) {
  let timer: number | undefined;

  function restart() {
    window.clearTimeout(timer);
    timer = window.setTimeout(action, milliseconds());
  }

  onMounted(() => {
    EVENTS.forEach((name) => window.addEventListener(name, restart));
    restart();
  });

  onUnmounted(() => {
    EVENTS.forEach((name) => window.removeEventListener(name, restart));
    window.clearTimeout(timer);
  });

  return { restart };
}
