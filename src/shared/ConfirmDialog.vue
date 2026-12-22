<template>
  <ModalDialog :title="title" @close="emit('cancel')">
    <p class="mb-5 text-lg"><slot /></p>
    <p v-if="error" role="alert" class="mb-4 font-semibold text-ribbon">{{ error }}</p>
    <div class="flex justify-end gap-3">
      <button type="button" class="btn" @click="emit('cancel')">Cancel</button>
      <button type="button" class="btn btn-primary" :disabled="busy" @click="emit('confirm')">{{ action }}</button>
    </div>
  </ModalDialog>
</template>

<script setup lang="ts">
import ModalDialog from './ModalDialog.vue';

defineProps<{ title: string; action: string; error: string; busy: boolean }>();
const emit = defineEmits<{ confirm: []; cancel: [] }>();
</script>
