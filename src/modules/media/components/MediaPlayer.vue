<template>
  <div v-if="item" class="overflow-hidden">
    <YouTubeVideo
      v-if="item.type === 'youtube'"
      :key="playCount"
      :video-id="item.videoId"
      :muted="muted"
      @playing="failures = 0"
      @ended="next"
      @failed="fail"
    />
    <video
      v-else-if="item.type === 'video'"
      :key="`video-${playCount}`"
      class="size-full object-contain"
      :muted="muted"
      :src="item.url"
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
      :src="item.url"
      alt=""
      @load="showImage"
      @error="fail"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import type { MediaItem } from '../media.api';
import YouTubeVideo from './YouTubeVideo.vue';

const IMAGE_MS = 10_000;
const RETRY_MS = 30_000;

const props = defineProps<{ media: MediaItem[]; muted: boolean }>();

/** Goes up for every item, so one item alone also starts again from the beginning. */
const playCount = ref(0);
const failures = ref(0);
let timer: number | undefined;

const item = computed(() => props.media[playCount.value % props.media.length]);

function next() {
  window.clearTimeout(timer);
  playCount.value++;
}

function fail() {
  window.clearTimeout(timer);
  failures.value++;
  // When every item fails, wait a little instead of trying without a pause.
  const wait = failures.value >= props.media.length ? RETRY_MS : 0;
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
