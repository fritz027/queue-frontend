<template>
  <dialog
    ref="dialog"
    class="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-lg bg-white p-6 text-ink backdrop:bg-ink/50 sm:p-8"
    :aria-label="title"
    @close="emit('close')"
  >
    <h2 class="mb-5 text-2xl font-semibold">{{ title }}</h2>
    <slot />
  </dialog>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';

defineProps<{ title: string }>();
const emit = defineEmits<{ close: [] }>();

const dialog = ref<HTMLDialogElement>();
onMounted(() => dialog.value?.showModal());
</script>
