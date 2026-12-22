<template>
  <div class="grid grid-cols-11 gap-1.5" role="group" aria-label="Keyboard">
    <!-- mousedown.prevent keeps the cursor in the field that is being filled in -->
    <button
      v-for="key in keys"
      :key="key"
      type="button"
      class="btn min-h-14 min-w-0 px-0 active:scale-95 active:border-leaf active:bg-leaf active:text-white"
      :class="key.length === 1 ? 'text-2xl' : 'text-base'"
      :aria-label="names[key]"
      :disabled="numbersOnly && key.length === 1 && !/[\d.]/.test(key)"
      @mousedown.prevent
      @click="press(key)"
    >
      {{ key }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ numbersOnly: boolean }>();
const emit = defineEmits<{ type: [character: string]; erase: []; clear: [] }>();

const ERASE = 'Erase';
const CLEAR = 'Clear';

// Four rows of 11 keys. Add or change characters here.
const keys = [
  ...'1234567890', ERASE,
  ...'QWERTYUIOP', '#',
  ...'ASDFGHJKL', '-', '_',
  ...'ZXCVBNM', '.', '/', '&', CLEAR,
];

const names: Record<string, string> = {
  '#': 'Number sign',
  '-': 'Dash',
  _: 'Underscore',
  '.': 'Dot',
  '/': 'Slash',
  '&': 'And sign',
};

function press(key: string) {
  if (key === ERASE) emit('erase');
  else if (key === CLEAR) emit('clear');
  else emit('type', key);
}
</script>
