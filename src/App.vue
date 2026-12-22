<template>
  <TrialEnded v-if="license?.ended && route.name !== 'maintenance'" :contact="license.contact" />
  <div v-else class="flex min-h-dvh flex-col print:block" :style="{ '--bar': warning ? '2.25rem' : '0px' }">
    <p v-if="warning" class="bg-ribbon px-4 py-1.5 text-center font-semibold text-white print:hidden">{{ warning }}</p>
    <RouterView />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { daysText, license, loadLicense } from '@/modules/license/license';
import TrialEnded from '@/modules/license/TrialEnded.vue';
import { usePolling } from '@/shared/usePolling';

const WARN_DAYS = 7;
/** Members do not see the warning on the kiosk and the TV. */
const STAFF_PAGES = ['teller', 'teller-mini', 'maintenance'];

const route = useRoute();
usePolling(loadLicense, 30_000);

const warning = computed(() => {
  const days = license.value?.daysLeft;
  if (!days || days > WARN_DAYS || !STAFF_PAGES.includes(String(route.name))) return '';
  return `Trial period: ${daysText(days).toLowerCase()}`;
});
</script>
