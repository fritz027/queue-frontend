<template>
  <section class="break-inside-avoid">
    <h3 class="mb-2 text-xl font-semibold">{{ title }}</h3>
    <div class="relative overflow-x-auto rounded-lg bg-white">
      <table class="w-full text-right tabular-nums">
        <thead class="border-b border-line text-muted">
          <tr>
            <th class="px-4 py-2.5 text-left font-medium">{{ firstColumn }}</th>
            <th v-for="column in columns" :key="column" class="px-4 py-2.5 font-medium whitespace-nowrap">
              {{ column }}
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="line in lines" :key="line.name">
            <th class="px-4 py-2 text-left font-semibold whitespace-nowrap">{{ formatName(line.name) }}</th>
            <td v-for="(cell, index) in cells(line)" :key="index" class="px-4 py-2 whitespace-nowrap">{{ cell }}</td>
          </tr>
        </tbody>
        <tfoot v-if="total" class="border-t-2 border-leaf font-semibold">
          <tr>
            <th class="px-4 py-2.5 text-left">Total</th>
            <td v-for="(cell, index) in cells(total)" :key="index" class="px-4 py-2.5 whitespace-nowrap">{{ cell }}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
import { formatAmount } from '@/modules/queue/queue.format';
import type { ReportLine } from '../reports.api';
import { formatDuration } from '../reports.dates';

withDefaults(
  defineProps<{
    title: string;
    firstColumn: string;
    lines: ReportLine[];
    total?: ReportLine;
    formatName?: (name: string) => string;
  }>(),
  { total: undefined, formatName: (name: string) => name },
);

const columns = ['Tickets', 'Priority', 'Served', 'Skipped', 'Not finished', 'Average time', 'Amount'];

const cells = (line: ReportLine) => [
  line.tickets.toLocaleString('en-US'),
  line.priority.toLocaleString('en-US'),
  line.served.toLocaleString('en-US'),
  line.skipped.toLocaleString('en-US'),
  line.unfinished.toLocaleString('en-US'),
  formatDuration(line.averageSeconds),
  formatAmount(line.amount),
];
</script>
