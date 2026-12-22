<template>
  <ModalDialog :title="title" @close="emit('cancel')">
    <form class="space-y-5" @submit.prevent="emit('save', text)">
      <div>
        <label class="label" for="dialog-text">{{ label }}</label>
        <textarea v-if="multiline" id="dialog-text" v-model.trim="text" class="field py-2" rows="4" :maxlength="max" autofocus required />
        <input v-else id="dialog-text" v-model.trim="text" class="field" :maxlength="max" autocomplete="off" autofocus required />
      </div>
      <p v-if="error" role="alert" class="font-semibold text-ribbon">{{ error }}</p>
      <div class="flex justify-end gap-3">
        <button type="button" class="btn" @click="emit('cancel')">Cancel</button>
        <button class="btn btn-primary" :disabled="busy">Save</button>
      </div>
    </form>
  </ModalDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ModalDialog from './ModalDialog.vue';

/** A dialog with one text to fill in. */
const props = defineProps<{
  title: string;
  label: string;
  value: string;
  max: number;
  multiline?: boolean;
  error: string;
  busy: boolean;
}>();
const emit = defineEmits<{ save: [text: string]; cancel: [] }>();

const text = ref(props.value);
</script>
