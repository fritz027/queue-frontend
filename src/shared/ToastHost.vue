<template>
  <div class="fixed inset-x-4 bottom-4 z-50 sm:left-auto print:hidden" role="status">
    <Transition name="toast" mode="out-in">
      <div
        v-if="toast"
        :key="toast.id"
        class="flex min-h-14 items-center justify-between gap-6 rounded-md bg-bark px-5 font-medium text-white"
      >
        {{ toast.text }}
        <button
          v-if="toast.action"
          type="button"
          class="min-h-12 px-2 font-semibold underline underline-offset-4"
          @click="runAction"
        >
          {{ toast.actionLabel }}
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useToast } from './useToast';

const { toasts, dismiss } = useToast();
const toast = computed(() => toasts.value[0]);

function runAction() {
  const current = toast.value;
  if (!current) return;
  dismiss(current.id);
  current.action?.();
}
</script>
