<template>
  <section class="print:hidden">
    <div class="mb-2 flex flex-wrap items-center gap-3">
      <h3 class="mr-auto text-xl font-semibold">All tickets</h3>
      <template v-if="lastPage > 1">
        <span class="text-muted">Page {{ page }} of {{ lastPage }}</span>
        <button type="button" class="btn min-h-10 px-3" :disabled="page === 1" @click="emit('page', page - 1)">
          Previous
        </button>
        <button type="button" class="btn min-h-10 px-3" :disabled="page === lastPage" @click="emit('page', page + 1)">
          Next
        </button>
      </template>
    </div>
    <div class="relative overflow-x-auto rounded-lg bg-white">
      <table class="w-full text-left tabular-nums">
        <thead class="border-b border-line text-muted">
          <tr>
            <th v-for="column in columns" :key="column" class="px-4 py-2.5 font-medium whitespace-nowrap">
              {{ column }}
            </th>
            <th class="px-4 py-2.5 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="ticket in tickets" :key="ticket.id">
            <td class="px-4 py-2 whitespace-nowrap">{{ ticket.queuedAt }}</td>
            <td class="px-4 py-2 font-semibold whitespace-nowrap">{{ ticket.label }}</td>
            <td class="px-4 py-2">{{ ticket.memberNo }}</td>
            <td class="px-4 py-2">{{ tranLabel(ticket.tranType) }}</td>
            <td class="px-4 py-2 whitespace-nowrap">{{ ticket.tellerWindow ?? '-' }}</td>
            <td class="px-4 py-2 whitespace-nowrap">{{ STATUS_TEXT[ticket.status] }}</td>
            <td class="px-4 py-2 whitespace-nowrap">{{ ticket.servedAt?.slice(11, 19) ?? '-' }}</td>
            <td class="px-4 py-2 text-right">{{ ticket.amount > 0 ? formatAmount(ticket.amount) : '-' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
import { formatAmount } from '@/modules/queue/queue.format';
import type { Ticket } from '@/modules/queue/queue.types';

defineProps<{
  tickets: Ticket[];
  page: number;
  lastPage: number;
  tranLabel: (code: string | null) => string;
}>();
const emit = defineEmits<{ page: [page: number] }>();

const columns = ['Taken', 'Number', 'Member', 'Transaction', 'Teller', 'Status', 'Finished'];
const STATUS_TEXT = { 0: 'Not served', 1: 'Not finished', 2: 'Served', 3: 'Skipped' };
</script>
