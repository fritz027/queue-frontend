<template>
  <div class="mb-6">
    <h1 class="text-3xl font-semibold">{{ tellerWindow || 'Teller' }}</h1>
    <p class="mt-1 text-lg text-muted">
      {{ teller?.priorityOnly ? 'Priority lane only' : 'Priority first' }}: {{ allowedNames }}
    </p>
  </div>

  <p v-if="optionsError" role="alert" class="mb-5 font-medium text-ribbon">
    {{ optionsError }}
    <button type="button" class="underline" @click="loadOptions">Try again</button>
  </p>
  <p v-else-if="error" role="alert" class="mb-5 font-medium text-ribbon">{{ error }}</p>

  <div class="grid items-start gap-6 lg:grid-cols-[1fr_24rem]">
    <CurrentTicket
      v-if="tellerWindow"
      :ticket="current"
      :tran-label="tranLabel(current?.tranType ?? null)"
      :teller-window="tellerWindow"
      :waiting-count="waiting.length"
      :busy="busy || !tickets"
      @call="call()"
      @finish="finish"
      @act="onAct"
    />
    <p v-else class="rounded-lg border border-dashed border-line p-10 text-center text-lg text-muted">
      Your window is not set yet. Ask your supervisor to set it in Maintenance.
    </p>

    <div class="space-y-6">
      <section class="rounded-lg bg-white p-5">
        <h2 class="text-lg font-semibold">Waiting ({{ waiting.length }})</h2>
        <TicketList
          class="max-h-96 overflow-y-auto"
          :tickets="waiting"
          :tran-label="tranLabel"
          empty-text="No one is waiting."
        >
          <template #default="{ ticket }">
            <button
              v-if="tellerWindow"
              type="button"
              class="btn min-h-10 px-3 text-sm"
              :aria-label="`Call number ${ticket.label}`"
              :title="current ? 'Finish the current number first' : undefined"
              :disabled="busy || !!current"
              @click="call(ticket)"
            >
              Call
            </button>
          </template>
        </TicketList>
      </section>

      <section v-if="skipped.length" class="rounded-lg bg-white p-5">
        <h2 class="text-lg font-semibold">Skipped ({{ skipped.length }})</h2>
        <TicketList :tickets="skipped" :tran-label="tranLabel" empty-text="">
          <template #default="{ ticket }">
            <button type="button" class="btn min-h-10 px-3 text-sm" :disabled="busy" @click="requeue(ticket)">
              Return to queue
            </button>
          </template>
        </TicketList>
      </section>

      <p class="px-1 text-muted">{{ servedCount }} served today at this window</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useShortcuts } from '@/shared/useShortcuts';
import CurrentTicket from '../components/CurrentTicket.vue';
import TicketList from '../components/TicketList.vue';
import type { TicketAction } from '../queue.api';
import { useTeller } from '../useTeller';

const {
  teller,
  tellerWindow,
  allowedNames,
  tickets,
  waiting,
  skipped,
  current,
  servedCount,
  tranLabel,
  busy,
  error,
  optionsError,
  loadOptions,
  next,
  call,
  finish,
  recall,
  skip,
  requeue,
} = useTeller();

const onAct = (action: TicketAction) => (action === 'skip' ? skip() : recall());

useShortcuts({ n: next, f: () => finish(false), r: recall, s: skip });
</script>
