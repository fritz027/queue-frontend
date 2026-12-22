<template>
  <div v-if="teller" ref="root" class="relative flex items-center gap-3" @keydown.esc="close">
    <span class="max-w-52 truncate font-semibold">{{ teller.fullName }}</span>
    <button
      ref="button"
      type="button"
      class="btn size-12 min-h-0 px-0"
      aria-label="Menu"
      aria-haspopup="true"
      :aria-expanded="open"
      @click="open = !open"
    >
      <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
        <path d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>
    <div v-if="open" class="absolute top-full right-0 z-20 mt-2 w-56 overflow-hidden rounded-md border border-line bg-white shadow-lg">
      <button
        v-if="!teller.mustChange"
        type="button"
        class="block min-h-12 w-full px-4 text-left font-medium hover:bg-page"
        @click="choose(startChange)"
      >
        Change password
      </button>
      <button
        type="button"
        class="block min-h-12 w-full border-t border-line px-4 text-left font-medium first:border-0 hover:bg-page"
        @click="choose(logout)"
      >
        Log out
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { useSession } from '../useSession';

const { teller, changing, logout } = useSession();

const root = ref<HTMLElement>();
const button = ref<HTMLButtonElement>();
const open = ref(false);

const startChange = () => {
  changing.value = true;
};

function choose(action: () => unknown) {
  open.value = false;
  void action();
}

function close() {
  if (!open.value) return;
  open.value = false;
  button.value?.focus();
}

const closeOutside = (event: PointerEvent) => {
  if (!root.value?.contains(event.target as Node)) open.value = false;
};

onMounted(() => document.addEventListener('pointerdown', closeOutside));
onUnmounted(() => document.removeEventListener('pointerdown', closeOutside));
</script>
