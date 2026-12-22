<template>
  <div class="flex gap-1">
    <button type="button" class="btn min-h-10 px-3" :aria-label="`Move ${name} up`" :disabled="busy || index === 0" @click="emit('move', -1)">
      ↑
    </button>
    <button type="button" class="btn min-h-10 px-3" :aria-label="`Move ${name} down`" :disabled="busy || index === count - 1" @click="emit('move', 1)">
      ↓
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ name: string; index: number; count: number; busy: boolean }>();
const emit = defineEmits<{ move: [step: number] }>();
</script>
