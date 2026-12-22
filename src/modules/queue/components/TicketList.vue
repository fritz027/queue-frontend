<template>
  <p v-if="tickets.length === 0" class="py-4 text-muted">{{ emptyText }}</p>
  <TransitionGroup v-else tag="ul" name="list" class="relative divide-y divide-line overflow-x-hidden">
    <li v-for="ticket in tickets" :key="ticket.id" class="flex w-full items-center gap-4 bg-white py-2.5">
      <span class="w-22 shrink-0 font-number text-3xl font-semibold tabular-nums">
        {{ ticket.label }}
      </span>
      <span class="min-w-0 flex-1">
        <span class="flex flex-wrap items-center gap-x-2 font-medium">
          {{ tranLabel(ticket.tranType) }}
          <span v-if="ticket.express" class="badge">Senior / PWD / Pregnant</span>
        </span>
        <span class="block truncate text-sm text-muted">
          Member {{ ticket.memberNo }}, {{ formatWait(ticket.waitSeconds) }}
        </span>
      </span>
      <slot :ticket="ticket" />
    </li>
  </TransitionGroup>
</template>

<script setup lang="ts">
import { formatWait } from '../queue.format';
import type { Ticket } from '../queue.types';

defineProps<{
  tickets: Ticket[];
  emptyText: string;
  tranLabel: (code: string | null) => string;
}>();
</script>
