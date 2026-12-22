<template>
  <div v-if="ad" class="aspect-video w-full bg-black">
    <YouTubeAd
      v-if="ad.type === 'youtube'"
      :key="playCount"
      :video-id="ad.videoId"
      :muted="muted"
      @playing="failures = 0"
      @ended="next"
      @failed="fail"
    />
    <video
      v-else-if="ad.type === 'video'"
      :key="`video-${playCount}`"
      class="size-full object-contain"
      :muted="muted"
      :src="ad.url"
      playsinline
      @canplay.once="start"
      @playing="failures = 0"
      @ended="next"
      @error="fail"
    />
    <img
      v-else
      :key="`image-${playCount}`"
      class="size-full object-contain"
      :src="ad.url"
      alt=""
      @load="showImage"
      @error="fail"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import type { Ad } from '../ads.api';
import YouTubeAd from './YouTubeAd.vue';

const IMAGE_MS = 10_000;
const RETRY_MS = 30_000;

const props = defineProps<{ ads: Ad[]; muted: boolean }>();

/** Goes up for every ad, so one ad alone also starts again from the beginning. */
const playCount = ref(0);
const failures = ref(0);
let timer: number | undefined;

const ad = computed(() => props.ads[playCount.value % props.ads.length]);

function next() {
  window.clearTimeout(timer);
  playCount.value++;
}

function fail() {
  window.clearTimeout(timer);
  failures.value++;
  // When every ad fails, wait a little instead of trying without a pause.
  const wait = failures.value >= props.ads.length ? RETRY_MS : 0;
  timer = window.setTimeout(next, wait);
}

function showImage() {
  failures.value = 0;
  window.clearTimeout(timer);
  timer = window.setTimeout(next, IMAGE_MS);
}

async function start(event: Event) {
  const video = event.target as HTMLVideoElement;
  try {
    await video.play();
  } catch {
    // The browser does not allow sound yet, so play without it.
    video.muted = true;
    await video.play().catch(() => undefined);
  }
}

onUnmounted(() => window.clearTimeout(timer));
</script>
