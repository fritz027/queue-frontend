<template>
  <form class="mx-auto mt-10 max-w-sm in-[.mini]:mt-0 space-y-4" @submit.prevent="login">
    <h1 class="text-3xl in-[.mini]:text-2xl font-semibold">Login</h1>
    <p v-if="notice" class="font-medium">{{ notice }}</p>
    <div>
      <label class="label" for="username">Username</label>
      <input
        id="username"
        v-model.trim="username"
        class="field"
        maxlength="20"
        autocomplete="username"
        autocapitalize="none"
        autofocus
        required
      />
    </div>
    <div>
      <label class="label" for="password">Password</label>
      <input
        id="password"
        v-model="password"
        type="password"
        class="field"
        maxlength="100"
        autocomplete="current-password"
        required
      />
    </div>
    <p v-if="error" role="alert" class="font-semibold text-ribbon">{{ error }}</p>
    <button class="btn btn-primary w-full" :disabled="busy">Log in</button>
    <p class="text-muted">Forgot your password? Ask your supervisor to reset it in Maintenance.</p>
  </form>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { Teller } from '@/modules/tellers/tellers.api';
import { errorMessage } from '@/shared/http';
import { authApi } from '../auth.api';

defineProps<{ notice: string }>();
const emit = defineEmits<{ done: [teller: Teller | null] }>();

const username = ref('');
const password = ref('');
const error = ref('');
const busy = ref(false);

async function login() {
  busy.value = true;
  error.value = '';
  try {
    emit('done', (await authApi.login(username.value, password.value)).teller);
  } catch (cause) {
    error.value = errorMessage(cause);
    password.value = '';
  } finally {
    busy.value = false;
  }
}
</script>
