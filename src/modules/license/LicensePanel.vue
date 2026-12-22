<template>
  <section class="max-w-2xl rounded-lg bg-white p-6">
    <h2 class="mb-3 text-2xl font-semibold">License</h2>
    <template v-if="license">
      <p v-if="!license.until" class="text-lg">Full version. There is no end date.</p>
      <p v-else-if="license.ended" class="text-lg font-semibold text-ribbon">
        The trial period ended on {{ longDate(license.until) }}. Numbers cannot be given or called.
      </p>
      <p v-else class="text-lg">
        Trial until <strong>{{ longDate(license.until) }}</strong> ({{ daysText(license.daysLeft!) }}). After that day, no
        numbers can be given or called. Maintenance and reports keep working.
      </p>
      <p v-if="license.until && license.contact" class="mt-1">Contact: {{ license.contact }}</p>
    </template>

    <form v-if="license?.until !== null" class="mt-6" @submit.prevent="save">
      <label class="label" for="license-code">Activation code</label>
      <textarea id="license-code" v-model="code" class="field h-auto py-2" rows="4" autocomplete="off" spellcheck="false" required />
      <p v-if="error" role="alert" class="mt-2 font-semibold text-ribbon">{{ error }}</p>
      <button class="btn btn-primary mt-4" :disabled="busy">Activate</button>
    </form>
    <p v-if="saved" role="status" class="mt-4 font-semibold text-leaf">Code saved. The screens open again within one minute.</p>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useMaintenanceAction } from '@/shared/useMaintenanceAction';
import { daysText, license, longDate, saveLicense } from './license';

const props = defineProps<{ pin: string }>();
const emit = defineEmits<{ locked: [message: string] }>();
const { error, busy, run } = useMaintenanceAction((message) => emit('locked', message));

const code = ref('');
const saved = ref(false);

async function save() {
  saved.value = false;
  if (!(await run(() => saveLicense(code.value, props.pin)))) return;
  code.value = '';
  saved.value = true;
}
</script>
