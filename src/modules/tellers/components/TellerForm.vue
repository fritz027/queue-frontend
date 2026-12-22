<template>
  <ModalDialog :title="teller ? `Edit ${teller.fullName}` : 'Add teller'" @close="emit('close')">
    <form class="space-y-5" @submit.prevent="save">
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="label" for="full-name">Full name</label>
          <input id="full-name" v-model.trim="form.fullName" class="field" maxlength="60" autocomplete="off" required />
        </div>
        <div>
          <label class="label" for="new-username">Username</label>
          <input
            id="new-username"
            v-model.trim="form.username"
            class="field lowercase disabled:opacity-60"
            minlength="3"
            maxlength="20"
            pattern="[A-Za-z0-9._\-]+"
            title="Letters and numbers, without spaces"
            autocomplete="off"
            :disabled="!!teller"
            required
          />
        </div>
        <div>
          <label class="label" for="own-window">Window</label>
          <select id="own-window" v-model="form.tellerWindow" class="field" required>
            <option value="" disabled>Choose a window</option>
            <option v-for="name in windows" :key="name">{{ name }}</option>
          </select>
        </div>
        <div>
          <label class="label" for="lane">Serves</label>
          <select id="lane" v-model="form.priorityOnly" class="field">
            <option :value="false">Everyone, priority first</option>
            <option :value="true">Priority lane only</option>
          </select>
        </div>
      </div>

      <fieldset>
        <legend class="label">Transactions this teller may call</legend>
        <div class="grid gap-2.5 sm:grid-cols-2">
          <label v-for="type in transactions" :key="type.code" class="choice min-h-11 text-base">
            <input v-model="form.tranTypes" type="checkbox" class="size-5 shrink-0 accent-leaf" :value="type.code" />
            {{ type.label }}
          </label>
        </div>
        <button type="button" class="mt-2.5 font-medium underline underline-offset-4" @click="toggleAll">
          {{ allChosen ? 'Clear all' : 'Choose all' }}
        </button>
      </fieldset>

      <p v-if="showEmpty || error" role="alert" class="font-semibold text-ribbon">{{ showEmpty ? 'Choose at least one transaction.' : error }}</p>
      <div class="flex justify-end gap-3">
        <button type="button" class="btn" @click="emit('close')">Cancel</button>
        <button class="btn btn-primary" :disabled="busy">Save teller</button>
      </div>
    </form>
  </ModalDialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import type { TranType } from '@/modules/queue/queue.types';
import ModalDialog from '@/shared/ModalDialog.vue';
import type { Teller, TellerInput } from '../tellers.api';

const props = defineProps<{
  teller?: Teller;
  windows: string[];
  transactions: TranType[];
  error: string;
  busy: boolean;
}>();
const emit = defineEmits<{ save: [input: TellerInput]; close: [] }>();

const form = reactive({
  username: props.teller?.username ?? '',
  fullName: props.teller?.fullName ?? '',
  // A window that was removed from the settings has to be chosen again.
  tellerWindow: props.windows.find((name) => name === props.teller?.tellerWindow) ?? '',
  priorityOnly: props.teller?.priorityOnly ?? false,
  // Includes hidden transactions, so they still work when they are shown again.
  tranTypes: [...(props.teller?.tranTypes ?? [])],
});
const tried = ref(false);
const showEmpty = computed(() => tried.value && form.tranTypes.length === 0);

const allChosen = computed(() =>
  props.transactions.every((type) => form.tranTypes.includes(type.code)),
);

function toggleAll() {
  form.tranTypes = allChosen.value ? [] : props.transactions.map((type) => type.code);
}

function save() {
  tried.value = true;
  if (form.tranTypes.length > 0) emit('save', { ...form, tranTypes: [...form.tranTypes] });
}
</script>
