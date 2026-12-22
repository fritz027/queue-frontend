<template>
  <header class="border-b border-line bg-white print:hidden">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 sm:px-6">
      <img :src="logo" alt="Teachers' Coop BPSTEMPC" class="my-2 mr-auto size-16" />
      <!-- The public "Get a number" screen has no links. -->
      <a
        v-if="route.name !== 'issue'"
        href="/display"
        target="_blank"
        class="py-4 font-medium text-muted hover:text-ink"
      >
        Open display
      </a>
      <TellerMenu v-if="route.name === 'teller'" />
    </div>
  </header>
  <main class="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
    <RouterView />
  </main>
  <ToastHost />
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router';
import logo from '@/assets/logo.png';
import TellerMenu from '@/modules/auth/components/TellerMenu.vue';
import ToastHost from '@/shared/ToastHost.vue';

const route = useRoute();
</script>
