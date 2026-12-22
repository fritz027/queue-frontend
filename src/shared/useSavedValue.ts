import { ref, watch } from 'vue';

/** A text value this computer remembers, such as its teller window. */
export function useSavedValue(key: string) {
  const value = ref(localStorage.getItem(key) ?? '');
  watch(value, (next) => localStorage.setItem(key, next));
  return value;
}
