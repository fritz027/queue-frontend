<template>
  <main class="flex min-h-dvh flex-col items-center justify-center bg-white p-6 text-center">
    <img :src="logo" alt="Teachers' Coop BPSTEMPC" class="mb-6 size-32" />
    <h1 class="text-[clamp(1.75rem,5vw,4rem)] leading-tight font-semibold">Trial period ended</h1>
    <p class="mt-4 max-w-2xl text-[clamp(1rem,2vw,1.75rem)]">
      The queue system needs to be activated. Your records are safe.
    </p>
    <p v-if="contact" class="mt-4 text-[clamp(1rem,2vw,1.75rem)] font-semibold">Contact: {{ contact }}</p>
  </main>
</template>

<script setup lang="ts">
import logo from '@/assets/logo.png';

defineProps<{ contact: string }>();
</script>
