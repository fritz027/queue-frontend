<template>
  <form v-if="!unlocked" class="mx-auto mt-10 max-w-sm space-y-4" @submit.prevent="open">
    <h1 class="text-3xl font-semibold">Maintenance</h1>
    <div>
      <label class="label" for="pin">Maintenance PIN</label>
      <input id="pin" v-model="pin" type="password" class="field" autocomplete="off" autofocus required />
    </div>
    <p v-if="error" role="alert" class="font-semibold text-ribbon">{{ error }}</p>
    <button class="btn btn-primary w-full" :disabled="busy">Open</button>
  </form>

  <template v-else>
    <div class="mb-6 flex flex-wrap items-center gap-3 print:hidden">
      <h1 class="sr-only">Maintenance</h1>
      <button
        v-for="item in tabs"
        :key="item.id"
        type="button"
        class="btn"
        :class="{ 'btn-primary': tab === item.id }"
        :aria-pressed="tab === item.id"
        @click="tab = item.id"
      >
        {{ item.label }}
      </button>
      <button type="button" class="btn ml-auto" @click="lock()">Lock</button>
    </div>

    <TransactionsPanel v-if="tab === 'transactions'" :pin="pin" @locked="lock" />
    <TellersPanel v-else-if="tab === 'tellers'" :pin="pin" @locked="lock" />
    <WindowsPanel v-else-if="tab === 'windows'" :pin="pin" @locked="lock" />
    <div v-else-if="tab === 'display'" class="space-y-10">
      <MediaPanel :pin="pin" @locked="lock" />
      <AnnouncementsPanel :pin="pin" @locked="lock" />
    </div>
    <LicensePanel v-else-if="tab === 'license'" :pin="pin" @locked="lock" />
    <ReportPanel v-else :pin="pin" @locked="lock" />
  </template>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AnnouncementsPanel from '@/modules/announcements/components/AnnouncementsPanel.vue';
import LicensePanel from '@/modules/license/LicensePanel.vue';
import MediaPanel from '@/modules/media/components/MediaPanel.vue';
import ReportPanel from '@/modules/reports/components/ReportPanel.vue';
import TellersPanel from '@/modules/tellers/components/TellersPanel.vue';
import WindowsPanel from '@/modules/windows/components/WindowsPanel.vue';
import { errorMessage } from '@/shared/http';
import TransactionsPanel from '../components/TransactionsPanel.vue';
import { createTransactionsApi } from '../transactions.api';

const tabs = [
  { id: 'transactions', label: 'Transactions' },
  { id: 'tellers', label: 'Tellers' },
  { id: 'windows', label: 'Windows' },
  { id: 'display', label: 'Display' },
  { id: 'reports', label: 'Reports' },
  { id: 'license', label: 'License' },
] as const;

// Kept in memory only: the PIN is asked again after leaving this page.
const pin = ref('');
const unlocked = ref(false);
const tab = ref<(typeof tabs)[number]['id']>('transactions');
const error = ref('');
const busy = ref(false);

async function open() {
  busy.value = true;
  error.value = '';
  try {
    await createTransactionsApi(() => pin.value).list(); // fails when the PIN is wrong
    unlocked.value = true;
  } catch (cause) {
    lock(errorMessage(cause));
  } finally {
    busy.value = false;
  }
}

function lock(message = '') {
  unlocked.value = false;
  pin.value = '';
  error.value = message;
}
</script>
