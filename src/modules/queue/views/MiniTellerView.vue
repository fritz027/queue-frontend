<template>
  <div class="flex min-h-[calc(100dvh-2rem-var(--bar,0px))] flex-col">
    <header class="flex items-center justify-between gap-2">
      <h1 class="truncate text-xl font-semibold">{{ tellerWindow || 'Teller' }}</h1>
      <TellerMenu class="text-sm [&>span]:max-w-28" />
    </header>

    <p v-if="!tellerWindow" class="my-auto text-center text-lg">
      Your window is not set yet. Ask your supervisor to set it in Maintenance.
    </p>
    <template v-else>
      <section class="flex flex-1 flex-col items-center justify-center py-3 text-center" aria-live="polite">
        <template v-if="current">
          <p :key="current.id" class="pop font-number text-8xl leading-none font-bold whitespace-nowrap text-leaf">{{ current.label }}</p>
          <span v-if="current.express" class="badge mt-2">Senior / PWD / Pregnant</span>
          <p class="mt-2 font-semibold">
            {{ tranLabel(current.tranType) }}<template v-if="current.amount > 0">, {{ formatAmount(current.amount) }}</template>
          </p>
          <p class="text-muted">Member {{ current.memberNo }}</p>
        </template>
        <p v-else class="text-2xl font-semibold">{{ waiting.length > 0 ? 'Ready to call' : 'No one is waiting' }}</p>
      </section>

      <button
        type="button"
        class="btn btn-primary min-h-16 w-full text-xl"
        :disabled="busy || !tickets || (!current && waiting.length === 0)"
        @click="next"
      >
        {{ current ? 'Finish and call next' : 'Call next' }}
      </button>
      <div class="mt-2 grid grid-cols-3 gap-2">
        <button type="button" class="btn px-1" :disabled="busy || !current" @click="recall">Call again</button>
        <button type="button" class="btn px-1" :disabled="busy || !current" @click="skip">Skip</button>
        <button type="button" class="btn px-1" :disabled="busy || !current" @click="finish(false)">Finish</button>
      </div>
      <footer class="mt-3 flex min-h-6 items-center justify-between gap-2 text-sm">
        <span v-if="error" role="alert" class="font-semibold text-ribbon">{{ error }}</span>
        <template v-else>
          <span class="font-semibold">{{ waiting.length }} waiting</span>
          <span v-if="toast" role="status" class="truncate text-muted">
            {{ toast.text }}
            <button v-if="toast.action" type="button" class="font-semibold text-ink underline" @click="undo">{{ toast.actionLabel }}</button>
          </span>
        </template>
      </footer>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import TellerMenu from '@/modules/auth/components/TellerMenu.vue';
import { useToast } from '@/shared/useToast';
import { formatAmount } from '../queue.format';
import { useTeller } from '../useTeller';

/** Offered by the desktop app (desktop/src/preload.ts). Not there in a normal browser. */
interface QueueDesktop {
  onCallNext(action: () => void): () => void;
}

const { tellerWindow, tickets, waiting, current, tranLabel, busy, error, next, recall, skip, finish } =
  useTeller();

const { toasts, dismiss } = useToast();
const toast = computed(() => toasts.value[0]);
function undo() {
  const item = toast.value;
  if (!item) return;
  dismiss(item.id);
  item.action?.();
}

// The key that works in every program, normally F9
let stop: (() => void) | undefined;
onMounted(() => {
  const desktop = (window as Window & { queueDesktop?: QueueDesktop }).queueDesktop;
  stop = desktop?.onCallNext(next);
});
onUnmounted(() => stop?.());
</script>
