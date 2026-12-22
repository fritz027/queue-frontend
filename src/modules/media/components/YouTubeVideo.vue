<template>
  <div ref="holder" class="size-full" />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { loadYouTube, YouTubeState, type YouTubePlayer } from '../youtube';

const START_LIMIT_MS = 20_000;

const props = defineProps<{ videoId: string; muted: boolean }>();
const emit = defineEmits<{ ended: []; failed: []; playing: [] }>();

const holder = ref<HTMLDivElement>();
let player: YouTubePlayer | undefined;
let ready = false;
let closed = false;
let startTimer: number | undefined;

const applySound = () => {
  if (ready) props.muted ? player?.mute() : player?.unMute();
};

onMounted(async () => {
  // Go to the next item when the video does not start, for example without internet.
  startTimer = window.setTimeout(() => emit('failed'), START_LIMIT_MS);
  try {
    const api = await loadYouTube();
    if (closed || !holder.value) return;
    const target = document.createElement('div');
    holder.value.append(target); // YouTube replaces this element with its own
    player = new api.Player(target, {
      videoId: props.videoId,
      width: '100%',
      height: '100%',
      // Browsers only start a video by themselves when it is muted.
      playerVars: { autoplay: 1, mute: 1, playsinline: 1, rel: 0, origin: location.origin },
      events: {
        onReady: () => {
          ready = true;
          player?.playVideo();
        },
        onStateChange: ({ data }) => {
          if (data === YouTubeState.Playing) {
            window.clearTimeout(startTimer);
            applySound();
            emit('playing');
          }
          if (data === YouTubeState.Ended) emit('ended');
        },
        onError: () => emit('failed'),
      },
    });
  } catch {
    if (!closed) emit('failed');
  }
});

watch(() => props.muted, applySound);

onUnmounted(() => {
  closed = true;
  window.clearTimeout(startTimer);
  player?.destroy();
});
</script>
