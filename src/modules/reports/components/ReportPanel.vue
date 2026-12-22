<template>
  <form class="mb-6 rounded-lg bg-white p-5 print:hidden" @submit.prevent="show">
    <h2 class="mb-4 text-2xl font-semibold">Queue report</h2>
    <div class="flex flex-wrap items-end gap-4">
      <div>
        <label class="label" for="from">From</label>
        <input id="from" v-model="range.from" type="date" class="field" :max="range.to" required />
      </div>
      <div>
        <label class="label" for="to">To</label>
        <input id="to" v-model="range.to" type="date" class="field" :min="range.from" required />
      </div>
      <button class="btn btn-primary" :disabled="busy">Show report</button>
      <div class="flex flex-wrap gap-2 lg:ml-auto">
        <button
          v-for="preset in datePresets()"
          :key="preset.label"
          type="button"
          class="btn px-4"
          :disabled="busy"
          @click="usePreset(preset.range)"
        >
          {{ preset.label }}
        </button>
      </div>
    </div>
    <p v-if="error" role="alert" class="mt-4 font-semibold text-ribbon">{{ error }}</p>
  </form>

  <div v-if="report" class="space-y-8">
    <div class="flex flex-wrap items-center gap-3">
      <img :src="logo" alt="Teachers' Coop BPSTEMPC" class="hidden size-16 print:block" />
      <h2 class="mr-auto text-2xl font-semibold">
        <span class="hidden print:inline">Queue report, </span>{{ title }}
      </h2>
      <template v-if="report.total.tickets > 0">
        <button type="button" class="btn print:hidden" @click="print">Print report</button>
        <button type="button" class="btn print:hidden" :disabled="busy" @click="download">
          Save for Excel
        </button>
      </template>
    </div>

    <p v-if="report.total.tickets === 0" class="rounded-lg border border-dashed border-line p-10 text-center text-lg text-muted">
      No tickets were taken on these dates.
    </p>

    <template v-else>
      <ReportTable title="By transaction" first-column="Transaction" :lines="report.byTransaction" :total="report.total" />
      <ReportTable v-if="report.byTeller.length" title="By teller" first-column="Teller" :lines="report.byTeller" />
      <ReportTable v-if="report.byDay.length > 1" title="By day" first-column="Date" :lines="report.byDay" :format-name="formatDay" />
      <p class="text-muted">
        Not finished: never called, or left open. Average time: from taking the ticket until Finish.
        Amount: served tickets only.
      </p>
      <ReportTickets
        :tickets="tickets"
        :page="page"
        :last-page="lastPage"
        :tran-label="tranLabel"
        @page="(value) => run(() => loadPage(value))"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, shallowRef } from 'vue';
import logo from '@/assets/logo.png';
import type { Ticket } from '@/modules/queue/queue.types';
import { createTransactionsApi, type TransactionType } from '@/modules/transactions/transactions.api';
import { ApiError, errorMessage } from '@/shared/http';
import { createReportsApi, type DateRange, type ReportSummary } from '../reports.api';
import { datePresets, formatDay } from '../reports.dates';
import ReportTable from './ReportTable.vue';
import ReportTickets from './ReportTickets.vue';

const props = defineProps<{ pin: string }>();
const emit = defineEmits<{ locked: [message: string] }>();

const api = createReportsApi(() => props.pin);

const range = reactive<DateRange>({ ...datePresets()[0]!.range });
const report = shallowRef<ReportSummary>();
const tickets = shallowRef<Ticket[]>([]);
const types = shallowRef<TransactionType[]>([]);
const page = ref(1);
const pageSize = ref(100);
const error = ref('');
const busy = ref(false);

const lastPage = computed(() =>
  Math.max(1, Math.ceil((report.value?.total.tickets ?? 0) / pageSize.value)),
);
const title = computed(() => {
  if (!report.value) return '';
  const { from, to } = report.value;
  return from === to ? formatDay(from) : `${formatDay(from)} to ${formatDay(to)}`;
});
const tranLabel = (code: string | null) =>
  types.value.find((type) => type.code === code)?.label ?? 'Not set';

async function run(action: () => Promise<void>) {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  try {
    await action();
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 401) emit('locked', cause.message);
    error.value = errorMessage(cause);
  } finally {
    busy.value = false;
  }
}

/** Uses the dates of the report on screen, also when the date fields were changed since. */
async function loadPage(value: number) {
  const result = await api.tickets(report.value!, value);
  tickets.value = result.tickets;
  pageSize.value = result.pageSize;
  page.value = value;
}

const show = () =>
  run(async () => {
    tickets.value = [];
    report.value = await api.summary({ ...range });
    await loadPage(1);
  });

function usePreset(preset: DateRange) {
  Object.assign(range, preset);
  void show();
}

const print = () => window.print();

const download = () =>
  run(async () => {
    const { from, to } = report.value!;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(await api.file({ from, to }));
    link.download = `queue-report-${from}-to-${to}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  });

onMounted(async () => {
  await run(async () => {
    types.value = await createTransactionsApi(() => props.pin).list();
  });
  await show();
});
</script>
