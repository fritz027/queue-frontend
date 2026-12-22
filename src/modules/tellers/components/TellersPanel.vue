<template>
  <div class="mb-6 flex flex-wrap items-center gap-3">
    <h2 class="mr-auto text-2xl font-semibold">Tellers</h2>
    <button type="button" class="btn btn-primary" @click="edit()">Add teller</button>
  </div>

  <p v-if="error && !editing && !resetting" role="alert" class="mb-4 font-semibold text-ribbon">{{ error }}</p>

  <p v-if="loaded && tellers.length === 0" class="rounded-lg border border-dashed border-line p-10 text-center text-lg text-muted">
    No tellers yet. Add the first one so the Teller screen can be used.
  </p>
  <div v-else class="relative overflow-x-auto rounded-lg bg-white">
    <table class="w-full text-left">
      <thead class="border-b border-line text-muted">
        <tr>
          <th v-for="title in columns" :key="title" class="px-4 py-3 font-medium whitespace-nowrap">{{ title }}</th>
          <th class="px-4 py-3"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody class="divide-y divide-line">
        <tr v-for="teller in tellers" :key="teller.id">
          <td class="px-4 py-2 text-lg font-semibold">{{ teller.fullName }}</td>
          <td class="px-4 py-2">{{ teller.username }}</td>
          <td class="px-4 py-2 whitespace-nowrap">
            <span v-if="teller.tellerWindow">{{ teller.tellerWindow }}</span>
            <span v-else class="font-semibold text-ribbon">Not set</span>
            <span v-if="teller.priorityOnly" class="block text-sm text-muted">Priority lane only</span>
          </td>
          <td class="min-w-48 px-4 py-2">{{ allowedText(teller) }}</td>
          <td class="px-4 py-2" :class="{ 'font-semibold text-ribbon': !teller.active }">
            {{ !teller.active ? 'Turned off' : teller.mustChange ? 'Temporary password' : 'Active' }}
          </td>
          <td class="px-4 py-2 whitespace-nowrap">{{ teller.lastLogin ?? 'Never' }}</td>
          <td class="px-4 py-2">
            <div class="flex justify-end gap-2">
              <button type="button" class="btn min-h-10 px-3" :disabled="busy" @click="edit(teller)">Edit</button>
              <button type="button" class="btn min-h-10 px-3 whitespace-nowrap" :disabled="busy" @click="askReset(teller)">
                Reset password
              </button>
              <button type="button" class="btn min-h-10 w-24 px-3 whitespace-nowrap" :disabled="busy" @click="toggle(teller)">
                {{ teller.active ? 'Turn off' : 'Turn on' }}
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <p v-if="uncovered.length" role="status" class="mt-4 text-lg font-semibold text-ribbon">
    No teller can call: {{ uncovered.join(', ') }}. Give it to a teller who serves everyone.
  </p>

  <TellerForm
    v-if="editing"
    :teller="editing.teller"
    :windows="options.tellerWindows"
    :transactions="options.tranTypes"
    :error="error"
    :busy="busy"
    @save="save"
    @close="editing = undefined"
  />

  <ModalDialog v-if="resetting" title="Reset password" @close="resetting = undefined">
    <p class="mb-5 text-lg">
      {{ resetting.fullName }} will be logged out and needs a new temporary password to log in.
    </p>
    <p v-if="error" role="alert" class="mb-4 font-semibold text-ribbon">{{ error }}</p>
    <div class="flex justify-end gap-3">
      <button type="button" class="btn" @click="resetting = undefined">Cancel</button>
      <button type="button" class="btn btn-primary" :disabled="busy" @click="reset">Reset password</button>
    </div>
  </ModalDialog>

  <ModalDialog v-if="issued" title="Temporary password" @close="issued = undefined">
    <dl class="mb-5 grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2 text-lg">
      <dt class="text-muted">Username</dt>
      <dd class="font-semibold">{{ issued.username }}</dd>
      <dt class="text-muted">Password</dt>
      <dd class="font-mono text-3xl font-bold select-all">{{ issued.password }}</dd>
    </dl>
    <p class="mb-5">
      Give this to {{ issued.fullName }} now. It is shown only once. They will set their own
      password at the first login.
    </p>
    <button type="button" class="btn btn-primary w-full" @click="issued = undefined">Done</button>
  </ModalDialog>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, shallowRef } from 'vue';
import { useQueueOptions } from '@/modules/queue/useQueueOptions';
import { ApiError, errorMessage } from '@/shared/http';
import ModalDialog from '@/shared/ModalDialog.vue';
import { useToast } from '@/shared/useToast';
import { createTellersApi, type Teller, type TellerInput, type TellersReply } from '../tellers.api';
import TellerForm from './TellerForm.vue';

const props = defineProps<{ pin: string }>();
const emit = defineEmits<{ locked: [message: string] }>();

const columns = ['Name', 'Username', 'Window', 'Transactions', 'Status', 'Last login'];

const api = createTellersApi(() => props.pin);
const { options } = useQueueOptions();
const toast = useToast();

const tellers = shallowRef<Teller[]>([]);
const loaded = ref(false);
const editing = shallowRef<{ teller?: Teller }>();
const resetting = shallowRef<Teller>();
const issued = shallowRef<{ username: string; fullName: string; password: string }>();
const error = ref('');
const busy = ref(false);

const allowedText = (teller: Teller) => {
  const names = options.value.tranTypes
    .filter((type) => teller.tranTypes.includes(type.code))
    .map((type) => type.label);
  return names.length > 0 && names.length === options.value.tranTypes.length
    ? 'All'
    : names.join(', ') || 'None';
};

/** Transactions whose regular numbers nobody would call. */
const uncovered = computed(() => {
  if (!loaded.value || tellers.value.length === 0) return [];
  const ready = tellers.value.filter(
    (teller) => teller.active && teller.tellerWindow && !teller.priorityOnly,
  );
  return options.value.tranTypes
    .filter((type) => !ready.some((teller) => teller.tranTypes.includes(type.code)))
    .map((type) => type.label);
});

/** Runs one change and shows the new list. Gives back the reply when it worked. */
async function run(action: () => Promise<TellersReply>): Promise<TellersReply | undefined> {
  if (busy.value) return undefined;
  busy.value = true;
  error.value = '';
  try {
    const reply = await action();
    tellers.value = reply.tellers;
    loaded.value = true;
    return reply;
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 401) emit('locked', cause.message);
    error.value = errorMessage(cause);
    return undefined;
  } finally {
    busy.value = false;
  }
}

function edit(teller?: Teller) {
  error.value = '';
  editing.value = { teller };
}

async function save(input: TellerInput) {
  const teller = editing.value?.teller;
  const reply = await run(() =>
    teller
      ? api.update(teller.id, { ...input, active: teller.active })
      : api.create(input),
  );
  if (!reply) return;
  editing.value = undefined;
  if (reply.temporaryPassword) {
    issued.value = { username: input.username.toLowerCase(), fullName: input.fullName, password: reply.temporaryPassword };
  } else {
    toast.show(`${input.fullName} saved`);
  }
}

function askReset(teller: Teller) {
  error.value = '';
  resetting.value = teller;
}

async function reset() {
  const teller = resetting.value!;
  const reply = await run(() => api.resetPassword(teller.id));
  if (!reply?.temporaryPassword) return;
  resetting.value = undefined;
  issued.value = { ...teller, password: reply.temporaryPassword };
}

async function toggle(teller: Teller) {
  if (!teller.tellerWindow || teller.tranTypes.length === 0) {
    edit(teller); // an account from an earlier version is not complete yet
    return;
  }
  if (await run(() => api.update(teller.id, { ...teller, active: !teller.active }))) {
    toast.show(`${teller.fullName} is turned ${teller.active ? 'off' : 'on'}`);
  }
}

onMounted(() => run(api.list));
</script>
