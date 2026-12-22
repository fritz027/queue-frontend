<template>
  <div class="grid grid-cols-3 gap-2" role="group" aria-label="Number pad">
    <!-- mousedown.prevent keeps the cursor in the field that is being filled in -->
    <button
      v-for="key in keys"
      :key="key"
      type="button"
      class="btn min-h-16 px-0 font-number text-3xl active:scale-95 active:border-leaf active:bg-leaf active:text-white"
      :disabled="key === '.' && !decimal"
      @mousedown.prevent
      @click="emit('press', key)"
    >
      {{ key }}
    </button>
    <button
      type="button"
      class="btn min-h-16 px-0 active:scale-95"
      @mousedown.prevent
      @click="emit('erase')"
    >
      Erase
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ decimal: boolean }>();
const emit = defineEmits<{ press: [key: string]; erase: [] }>();

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0'];
</script>
