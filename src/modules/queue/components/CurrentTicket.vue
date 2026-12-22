<template>
  <section class="rounded-lg border-t-8 border-leaf bg-white p-6 sm:p-8">
    <template v-if="ticket">
      <h2 class="flex items-center gap-3 text-lg text-muted">
        Now serving
        <span v-if="ticket.express" class="badge">Senior / PWD / Pregnant</span>
      </h2>
      <div class="flex flex-wrap items-end gap-x-10 gap-y-4">
        <p :key="ticket.id" class="pop font-number text-[9rem] leading-[0.95] font-bold whitespace-nowrap text-leaf">{{ ticket.label }}</p>
        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 pb-4 text-lg">
          <dt class="text-muted">Member</dt>
          <dd class="font-semibold">{{ ticket.memberNo }}</dd>
          <dt class="text-muted">Transaction</dt>
          <dd class="font-semibold">{{ tranLabel }}</dd>
          <template v-if="ticket.amount > 0">
            <dt class="text-muted">Amount</dt>
            <dd class="font-semibold">{{ formatAmount(ticket.amount) }}</dd>
          </template>
        </dl>
      </div>
      <div class="mt-6 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          class="btn btn-primary min-h-14 text-lg sm:col-span-2"
          :disabled="busy"
          @click="emit('finish', true)"
        >
          Finish and call next <kbd class="kbd">N</kbd>
        </button>
        <button type="button" class="btn sm:col-span-2" :disabled="busy" @click="emit('finish', false)">
          Finish <kbd class="kbd">F</kbd>
        </button>
        <button type="button" class="btn" :disabled="busy" @click="emit('act', 'recall')">
          Call again <kbd class="kbd">R</kbd>
        </button>
        <button type="button" class="btn" :disabled="busy" @click="emit('act', 'skip')">
          Skip, not here <kbd class="kbd">S</kbd>
        </button>
      </div>
    </template>

    <template v-else>
      <h2 class="text-2xl font-semibold">{{ tellerWindow }} is free</h2>
      <p class="mt-1 text-lg text-muted">
        {{ waitingCount === 0 ? 'No one is waiting.' : `${waitingCount} waiting.` }}
      </p>
      <button
        type="button"
        class="btn btn-primary mt-8 min-h-16 w-full text-xl"
        :disabled="busy || waitingCount === 0"
        @click="emit('call')"
      >
        Call next <kbd class="kbd">N</kbd>
      </button>
    </template>
  </section>
</template>

<script setup lang="ts">
import type { TicketAction } from '../queue.api';
import { formatAmount } from '../queue.format';
import type { Ticket } from '../queue.types';

defineProps<{
  ticket?: Ticket;
  tranLabel: string;
  tellerWindow: string;
  waitingCount: number;
  busy: boolean;
}>();

const emit = defineEmits<{
  call: [];
  finish: [callNext: boolean];
  act: [action: TicketAction];
}>();
</script>
