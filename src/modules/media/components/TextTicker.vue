<template>
  <div class="overflow-hidden bg-bark py-[1.1vh] text-[clamp(1.25rem,3vh,3rem)] font-medium text-white">
    <!-- Computers with animations turned off get one message at a time instead. -->
    <p v-if="still" class="truncate px-6 text-center lg:px-10">{{ messages[index % messages.length] }}</p>
    <div v-else class="flex">
      <!-- Two equal copies follow each other, so the line never has a gap. -->
      <div
        v-for="copy in 2"
        :key="copy"
        :ref="(element) => copy === 1 && (group = element as HTMLElement | null)"
        class="ticker flex min-w-full shrink-0 justify-around whitespace-nowrap"
        :style="{ animationDuration: `${seconds}s` }"
        :aria-hidden="copy === 2"
      >
        <span v-for="(message, i) in messages" :key="i" class="flex items-center">
          <span class="px-[4vw]">{{ message }}</span>
          <span class="size-[0.5em] rounded-full bg-ribbon" />
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';

/** Part of the screen width the text moves each second. Lower is slower. */
const SPEED = 0.06;
const STILL_MS = 7000;

const props = defineProps<{ messages: string[] }>();

const group = ref<HTMLElement | null>(null);
const seconds = ref(30);
const index = ref(0);
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let timer: number | undefined;

function measure() {
  if (group.value) seconds.value = group.value.offsetWidth / (window.innerWidth * SPEED);
}

watch(() => props.messages, measure, { flush: 'post' });

onMounted(() => {
  measure();
  void document.fonts.ready.then(measure);
  window.addEventListener('resize', measure);
  if (still) timer = window.setInterval(() => index.value++, STILL_MS);
});

onUnmounted(() => {
  window.removeEventListener('resize', measure);
  window.clearInterval(timer);
});
</script>

<style scoped>
.ticker {
  animation: ticker linear infinite;
}

@keyframes ticker {
  to {
    transform: translateX(-100%);
  }
}
</style>
