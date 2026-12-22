import { ref } from 'vue';

export interface Toast {
  id: number;
  text: string;
  actionLabel?: string;
  action?: () => void;
}

const VISIBLE_MS = 5000;

const toasts = ref<Toast[]>([]);
let nextId = 1;

/** Short messages in the corner of the screen, with an optional button such as Undo. */
export function useToast() {
  const dismiss = (id: number) => {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
  };

  function show(text: string, actionLabel?: string, action?: () => void) {
    const id = nextId++;
    // Only the latest message is kept, so an old Undo can never be pressed by mistake.
    toasts.value = [{ id, text, actionLabel, action }];
    window.setTimeout(() => dismiss(id), VISIBLE_MS);
  }

  return { toasts, show, dismiss };
}
