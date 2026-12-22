<template>
  <div class="flex min-h-dvh flex-col bg-white lg:h-dvh lg:overflow-hidden">
    <header class="flex flex-wrap items-center justify-between gap-4 px-6 py-2 lg:px-10">
      <div class="flex items-center gap-5">
        <img :src="logo" alt="Teachers' Coop BPSTEMPC" class="size-20" />
        <h1 class="text-2xl font-semibold lg:text-4xl">Now serving</h1>
      </div>
      <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
        <button
          v-if="!soundOn"
          type="button"
          class="rounded-md border border-line px-4 py-2 font-medium hover:border-leaf"
          @click="enableSound"
        >
          Turn on sound
        </button>
        <button
          v-else-if="hasMedia"
          type="button"
          class="rounded-md border border-line px-4 py-2 font-medium hover:border-leaf"
          @click="videoSound = videoSound === 'off' ? '' : 'off'"
        >
          {{ videoSound === 'off' ? 'Unmute videos' : 'Mute videos' }}
        </button>
        <!-- Hidden in full screen, so the public only sees the numbers. -->
        <select
          v-if="soundOn && voices.length > 1 && !isFullscreen"
          v-model="voiceName"
          class="max-w-56 rounded-md border border-line bg-white px-3 py-2 font-medium"
          aria-label="Announcer voice"
        >
          <option v-for="voice in voices" :key="voice.name" :value="voice.name">{{ voiceLabel(voice) }}</option>
        </select>
        <button
          v-if="canGoFullscreen && !isFullscreen"
          type="button"
          class="rounded-md border border-line px-4 py-2 font-medium hover:border-leaf"
          @click="goFullscreen"
        >
          Full screen
        </button>
        <time class="font-number text-3xl font-semibold tabular-nums lg:text-4xl">{{ clock }}</time>
      </div>
    </header>

    <p v-if="error" role="alert" class="bg-ribbon px-6 py-2 font-semibold text-white lg:px-10">
      Connection lost. These numbers may be out of date.
    </p>

    <main class="grid min-h-0 flex-1" :class="layout.main">
      <section
        class="flex min-h-0 flex-col items-center justify-center border-t border-line p-4 text-center"
        aria-live="polite"
      >
        <template v-if="latest">
          <p :key="latest.id" class="pop font-number leading-[0.85] font-bold whitespace-nowrap text-leaf" :style="{ fontSize: fit(latest.label, layout.number) }">
            {{ latest.label }}
          </p>
          <p class="mt-[2vh] font-semibold" :class="layout.window">{{ latest.tellerWindow }}</p>
        </template>
        <p v-else class="text-3xl text-muted">Please wait for your number</p>
      </section>

      <section class="min-h-0 overflow-hidden bg-bark text-white" :class="layout.others">
        <TransitionGroup
          tag="ul"
          name="list"
          class="relative grid gap-x-6 px-6 py-[0.5vh]"
          :class="{ 'grid-cols-2': others.length > 5 }"
        >
          <li
            v-for="entry in others"
            :key="entry.id"
            class="flex w-full items-center justify-between gap-3 border-b border-white/20 last:border-0"
            :class="compact ? 'py-[0.5vh]' : 'py-[1vh]'"
          >
            <span
              class="min-w-0 truncate font-medium"
              :class="compact ? 'text-[clamp(1rem,2.6vh,2.5rem)]' : 'text-[clamp(1.25rem,3vh,3rem)]'"
            >{{ entry.tellerWindow }}</span>
            <span
              class="font-number leading-none font-bold whitespace-nowrap tabular-nums"
              :class="compact ? 'text-[clamp(1.75rem,4.2vh,5rem)]' : 'text-[clamp(2.25rem,6.5vh,8rem)]'"
            >
              {{ entry.label }}
            </span>
          </li>
        </TransitionGroup>
      </section>

      <section v-if="hasMedia" class="aspect-video min-h-0 min-w-0 bg-bark lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-auto">
        <MediaPlayer class="size-full" :media="media!" :muted="mediaMuted" />
      </section>
    </main>

    <footer class="flex flex-wrap items-baseline bg-leaf text-white gap-x-8 gap-y-2 px-6 py-[1.2vh] lg:px-10">
      <h2 class="text-2xl font-semibold">Next</h2>
      <p v-if="upcoming.length === 0" class="text-2xl">No one is waiting</p>
      <span v-for="label in upcoming" :key="label" class="font-number text-5xl font-semibold tabular-nums">
        {{ label }}
      </span>
      <span v-if="moreCount > 0" class="text-2xl">and {{ moreCount }} more</span>
    </footer>

    <TextTicker v-if="ticker?.length" :messages="ticker" />

    <Transition name="call">
      <div
        v-if="calling"
        class="fixed inset-0 z-10 flex flex-col items-center justify-center bg-leaf p-8 text-center text-white"
      >
        <div :key="`${calling.id}-${calling.calledAt}`" class="pop">
          <p class="text-4xl font-semibold lg:text-6xl">{{ calling.express ? 'Now serving priority lane' : 'Now serving' }}</p>
          <p
            class="font-number leading-[0.95] font-bold whitespace-nowrap"
            :style="{ fontSize: fit(calling.label, 48) }"
          >
            {{ calling.label }}
          </p>
          <p class="text-5xl font-semibold lg:text-8xl">at {{ calling.tellerWindow }}</p>
          <p class="mt-4 text-3xl font-medium lg:text-5xl">Palihug adto sa {{ calling.tellerWindow }}</p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import logo from '@/assets/logo.png';
import { announcementsApi } from '@/modules/announcements/announcements.api';
import { mediaApi } from '@/modules/media/media.api';
import MediaPlayer from '@/modules/media/components/MediaPlayer.vue';
import TextTicker from '@/modules/media/components/TextTicker.vue';
import { usePolling } from '@/shared/usePolling';
import { useSavedValue } from '@/shared/useSavedValue';
import { displayApi } from '../display.api';
import { useCallAnnouncer } from '../useCallAnnouncer';
import { voiceLabel } from '../voices';

const UPCOMING_LIMIT = 6;

/** Long numbers such as P-DV12 get smaller letters, so they stay on one line. */
const fit = (label: string, size: number) =>
  `clamp(4rem, ${(size * Math.min(1, 3 / label.length)).toFixed(1)}vh, 40rem)`;

const { data: board, error } = usePolling(displayApi.board, 2000);
const { soundOn, calling, voices, voiceName, enableSound, announce } = useCallAnnouncer();

const { data: media } = usePolling(mediaApi.list, 30_000);
const { data: ticker } = usePolling(announcementsApi.messages, 30_000);
const hasMedia = computed(() => !!media.value?.length);
const videoSound = useSavedValue('queue.videoSound');
// Videos go quiet while a number is being called.
const mediaMuted = computed(() => !soundOn.value || videoSound.value === 'off' || !!calling.value);

const latest = computed(() => board.value?.serving[0]);
const others = computed(() => board.value?.serving.slice(1) ?? []);
/** Smaller rows when many windows are busy, so all of them fit. */
const compact = computed(() => others.value.length > 3);

/** With videos, they get about two thirds of the width. Without, the numbers fill the screen. */
const layout = computed(() =>
  hasMedia.value
    ? {
        main: 'lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] lg:grid-rows-[minmax(0,1fr)_auto]',
        number: 27,
        window: 'text-[clamp(2rem,6vh,6rem)]',
        others: 'lg:col-start-1 lg:row-start-2',
      }
    : {
        main: 'lg:grid-cols-[3fr_2fr]',
        number: 44,
        window: 'text-[clamp(2.25rem,7vh,7rem)]',
        others: '',
      },
);
const upcoming = computed(() => board.value?.waiting.slice(0, UPCOMING_LIMIT) ?? []);
const moreCount = computed(() => (board.value?.waiting.length ?? 0) - upcoming.value.length);

// Announce a number when it is new on the board or has been called again.
watch(board, (next, previous) => {
  if (!next || !previous) return; // do not announce old calls when the page opens
  const known = new Map(previous.serving.map((entry) => [entry.id, entry.calledAt]));
  next.serving
    .filter((entry) => entry.calledAt > (known.get(entry.id) ?? -1))
    .sort((a, b) => a.calledAt - b.calledAt)
    .forEach(announce);
});

const canGoFullscreen = document.fullscreenEnabled;
const isFullscreen = ref(false);
const updateFullscreen = () => (isFullscreen.value = document.fullscreenElement !== null);
const goFullscreen = () => document.documentElement.requestFullscreen().catch(() => undefined);
document.addEventListener('fullscreenchange', updateFullscreen);
onUnmounted(() => document.removeEventListener('fullscreenchange', updateFullscreen));

const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const clock = ref(now());
const timer = window.setInterval(() => (clock.value = now()), 1000);
onUnmounted(() => window.clearInterval(timer));
</script>
