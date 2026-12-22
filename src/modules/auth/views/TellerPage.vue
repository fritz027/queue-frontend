<template>
  <p v-if="loading" class="mt-10 text-center text-lg text-muted">Loading</p>
  <div v-else-if="loadError" class="mt-10 text-center">
    <p role="alert" class="mb-4 text-lg font-semibold text-ribbon">{{ loadError }}</p>
    <button type="button" class="btn" @click="load">Try again</button>
  </div>
  <LoginForm v-else-if="!teller" :notice="notice" @done="setTeller" />
  <ChangePasswordForm
    v-else-if="teller.mustChange || changing"
    :required="teller.mustChange"
    @done="passwordChanged"
    @cancel="teller.mustChange ? logout() : (changing = false)"
  />
  <MiniTellerView v-else-if="compact" />
  <TellerView v-else />
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import MiniTellerView from '@/modules/queue/views/MiniTellerView.vue';
import TellerView from '@/modules/queue/views/TellerView.vue';
import type { Teller } from '@/modules/tellers/tellers.api';
import { errorMessage } from '@/shared/http';
import { useToast } from '@/shared/useToast';
import { authApi } from '../auth.api';
import ChangePasswordForm from '../components/ChangePasswordForm.vue';
import LoginForm from '../components/LoginForm.vue';
import { useSession } from '../useSession';

/** compact = the small window of the desktop app */
defineProps<{ compact?: boolean }>();

const { teller, notice, changing, setTeller, logout } = useSession();
const toast = useToast();
const loading = ref(true);
const loadError = ref('');

async function load() {
  loading.value = true;
  loadError.value = '';
  try {
    setTeller((await authApi.me()).teller);
  } catch (cause) {
    loadError.value = errorMessage(cause);
  }
  loading.value = false;
}

function passwordChanged(value: Teller | null) {
  setTeller(value);
  toast.show('Password saved');
}

onMounted(load);
</script>
