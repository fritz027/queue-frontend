<template>
  <section class="mx-auto max-w-lg rounded-lg bg-white p-6 text-center print:p-0" aria-live="polite">
    <img :src="logo" alt="Teachers' Coop BPSTEMPC" class="mx-auto mb-3 hidden size-24 print:block" />
    <h1 class="text-xl">Your number</h1>
    <p class="pop font-number text-[9rem] leading-none font-bold whitespace-nowrap text-leaf print:text-[min(7rem,34vw)] print:text-black">
      {{ ticket.label }}
    </p>
    <p v-if="ticket.express" class="mt-2 text-lg font-semibold">
      Priority lane<br />Senior / PWD / Pregnant
    </p>
    <p class="mt-3 min-h-8 text-xl font-semibold print:hidden">{{ progress }}</p>
    <dl class="mt-3 space-y-1 text-lg print:text-base">
      <div class="flex justify-center gap-2">
        <dt class="text-muted">Member</dt>
        <dd class="font-medium">{{ ticket.memberNo }}</dd>
      </div>
      <div class="flex justify-center gap-2">
        <dt class="text-muted">Transaction</dt>
        <dd class="font-medium">{{ tranLabel }}</dd>
      </div>
      <div v-if="ticket.amount > 0" class="flex justify-center gap-2">
        <dt class="text-muted">Amount</dt>
        <dd class="font-medium">{{ formatAmount(ticket.amount) }}</dd>
      </div>
      <div class="flex justify-center gap-2">
        <dt class="text-muted">Taken</dt>
        <dd class="font-medium">{{ ticket.queuedAt }}</dd>
      </div>
    </dl>
    <div class="mt-6 space-y-3 print:hidden">
      <button type="button" class="btn btn-primary min-h-16 w-full text-xl" @click="print">Print ticket</button>
      <button type="button" class="btn w-full" @click="emit('done')">Finish without printing</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import logo from '@/assets/logo.png';
import { formatAmount } from '../queue.format';
import type { Ticket } from '../queue.types';

defineProps<{ ticket: Ticket; tranLabel: string; progress: string }>();
const emit = defineEmits<{ done: [] }>();

const print = () => window.print();

// The browser reports this when the print window closes. The screen is then ready for the next person.
const printed = () => emit('done');
onMounted(() => window.addEventListener('afterprint', printed));
onUnmounted(() => window.removeEventListener('afterprint', printed));
</script>
