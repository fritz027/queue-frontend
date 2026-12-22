<template>
  <form class="mx-auto mt-10 max-w-sm in-[.mini]:mt-0 space-y-4" @submit.prevent="save">
    <h1 class="text-3xl in-[.mini]:text-2xl font-semibold">{{ required ? 'Choose your password' : 'Change password' }}</h1>
    <p v-if="required">You logged in with a temporary password. Choose your own before you continue.</p>
    <div v-for="field in fields" :key="field.id">
      <label class="label" :for="field.id">{{ field.label }}</label>
      <input
        :id="field.id"
        v-model="form[field.id]"
        type="password"
        class="field"
        maxlength="100"
        :minlength="field.id === 'current' ? undefined : 8"
        :autocomplete="field.id === 'current' ? 'current-password' : 'new-password'"
        required
      />
    </div>
    <p class="text-muted">At least 8 characters.</p>
    <p v-if="error" role="alert" class="font-semibold text-ribbon">{{ error }}</p>
    <button class="btn btn-primary w-full" :disabled="busy">Save password</button>
    <button type="button" class="btn w-full" @click="emit('cancel')">
      {{ required ? 'Log out' : 'Cancel' }}
    </button>
  </form>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { Teller } from '@/modules/tellers/tellers.api';
import { errorMessage } from '@/shared/http';
import { authApi } from '../auth.api';

const props = defineProps<{ required: boolean }>();
const emit = defineEmits<{ done: [teller: Teller | null]; cancel: [] }>();

const fields = [
  { id: 'current', label: props.required ? 'Temporary password' : 'Current password' },
  { id: 'next', label: 'New password' },
  { id: 'repeat', label: 'New password again' },
] as const;

const form = reactive({ current: '', next: '', repeat: '' });
const error = ref('');
const busy = ref(false);

async function save() {
  error.value = '';
  if (form.next !== form.repeat) {
    error.value = 'The two new passwords are not the same.';
    return;
  }
  busy.value = true;
  try {
    emit('done', (await authApi.changePassword(form.current, form.next)).teller);
  } catch (cause) {
    error.value = errorMessage(cause);
  } finally {
    busy.value = false;
  }
}
</script>
