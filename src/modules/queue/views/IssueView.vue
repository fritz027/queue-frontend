<template>
  <p v-if="optionsError" role="alert" class="mb-5 text-lg font-medium text-ribbon">
    {{ optionsError }}
    <button type="button" class="underline" @click="loadOptions">Try again</button>
  </p>

  <!-- What was chosen so far, and the way back -->
  <div v-if="step === 'transaction' || step === 'details'" class="mb-5 flex flex-wrap items-center gap-3">
    <button type="button" class="btn" @click="back">Back</button>
    <span class="font-semibold">{{ express ? 'Priority lane' : 'Regular lane' }}</span>
    <span v-if="step === 'details' && type" class="font-semibold before:mr-3 before:content-['/']">
      {{ type.label }}
    </span>
    <button type="button" class="btn ml-auto" @click="reset">Start over</button>
  </div>

  <section v-if="step === 'lane'">
    <h1 class="mb-6 text-center text-4xl font-semibold">Choose your lane</h1>
    <div class="grid gap-6 md:grid-cols-2">
      <button type="button" class="step-choice min-h-72 items-center text-center" @click="chooseLane(true)">
        <span class="text-4xl font-semibold">Priority lane</span>
        <span class="mt-3 text-2xl">Senior citizen / PWD / Pregnant</span>
      </button>
      <button type="button" class="step-choice min-h-72 items-center text-center" @click="chooseLane(false)">
        <span class="text-4xl font-semibold">Regular lane</span>
        <span class="mt-3 text-2xl">All other members and visitors</span>
      </button>
    </div>
  </section>

  <section v-else-if="step === 'transaction'">
    <h1 class="mb-5 text-3xl font-semibold">Choose your transaction</h1>
    <div class="grid auto-rows-fr grid-cols-2 gap-4 lg:grid-cols-4">
      <button
        v-for="item in options.tranTypes"
        :key="item.code"
        type="button"
        class="step-choice min-h-40"
        @click="chooseType(item)"
      >
        <span class="text-2xl leading-tight font-semibold wrap-anywhere">{{ item.label }}</span>
        <span class="mt-2 text-lg">{{ waitingFor(item.code) }} waiting</span>
      </button>
    </div>
  </section>

  <section v-else-if="step === 'details' && type" class="mx-auto max-w-4xl">
    <h1 class="sr-only">Enter your details</h1>
    <DetailsForm :type="type" :error="error" :busy="busy" @submit="submit" />
  </section>

  <IssuedTicket
    v-else-if="step === 'ticket' && ticket"
    :ticket="ticket"
    :tran-label="type?.label ?? ''"
    :progress="progress"
    @done="reset"
  />
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { errorMessage } from '@/shared/http';
import { useIdle } from '@/shared/useIdle';
import { usePolling } from '@/shared/usePolling';
import DetailsForm from '../components/DetailsForm.vue';
import IssuedTicket from '../components/IssuedTicket.vue';
import { queueApi } from '../queue.api';
import { TicketStatus, type Ticket, type TranType } from '../queue.types';
import { useQueueOptions } from '../useQueueOptions';

/** The screen goes back to the first step when someone walks away. */
const IDLE_MS = 60_000;
const TICKET_IDLE_MS = 30_000;

type Step = 'lane' | 'transaction' | 'details' | 'ticket';

const { options, optionsError, loadOptions } = useQueueOptions();

const step = ref<Step>('lane');
const express = ref(false);
const type = ref<TranType>();
const ticket = ref<Ticket>();
const error = ref('');
const busy = ref(false);

const { data: waiting } = usePolling(queueApi.waiting, 4000);
const { data: mine, refresh } = usePolling(
  async () => (ticket.value ? queueApi.progress(ticket.value.id) : undefined),
  4000,
);

const idle = useIdle(() => (step.value === 'ticket' ? TICKET_IDLE_MS : IDLE_MS), reset);

function chooseLane(value: boolean) {
  express.value = value;
  step.value = 'transaction';
  void loadOptions(); // shows changes made on the Maintenance screen
}

function chooseType(value: TranType) {
  type.value = value;
  error.value = '';
  step.value = 'details';
}

function back() {
  step.value = step.value === 'details' ? 'transaction' : 'lane';
}

function reset() {
  step.value = 'lane';
  express.value = false;
  type.value = undefined;
  ticket.value = undefined;
  mine.value = undefined;
  error.value = '';
  idle.restart();
}

async function submit(details: { memberNo: string; amount: number }) {
  if (busy.value || !type.value) return;
  busy.value = true;
  error.value = '';
  try {
    ticket.value = await queueApi.issue({
      ...details,
      tranType: type.value.code,
      express: express.value,
    });
    step.value = 'ticket';
    idle.restart();
    void refresh();
  } catch (cause) {
    error.value = errorMessage(cause);
  } finally {
    busy.value = false;
  }
}

const waitingFor = (code: string) => waiting.value?.[code] ?? 0;

/** Follows the ticket on screen while the queue moves. */
const progress = computed(() => {
  if (!mine.value) return '';
  const { status, tellerWindow, ahead } = mine.value;
  if (status === TicketStatus.Serving) return `Go to ${tellerWindow}`;
  if (status !== TicketStatus.Waiting) return '';
  if (ahead === 0) return 'You are next';
  return ahead === 1 ? '1 person ahead of you' : `${ahead} people ahead of you`;
});
</script>
