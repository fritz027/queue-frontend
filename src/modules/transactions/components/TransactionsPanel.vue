<template>
    <div class="mb-6 flex flex-wrap items-center gap-3">
      <h2 class="mr-auto text-2xl font-semibold">Transactions</h2>
      <button type="button" class="btn btn-primary" @click="edit()">Add transaction</button>
    </div>

    <p v-if="error && !editing" role="alert" class="mb-4 font-semibold text-ribbon">{{ error }}</p>

    <div class="relative overflow-x-auto rounded-lg bg-white">
      <table class="w-full text-left">
        <thead class="border-b border-line text-muted">
          <tr>
            <th v-for="title in columns" :key="title" class="px-4 py-3 font-medium whitespace-nowrap">
              {{ title }}
            </th>
            <th class="px-4 py-3"><span class="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="(item, index) in types" :key="item.code">
            <td class="px-4 py-2">
              <div class="flex gap-1">
                <button
                  type="button"
                  class="btn min-h-10 px-3"
                  :aria-label="`Move ${item.label} up`"
                  :disabled="busy || index === 0"
                  @click="move(index, -1)"
                >
                  ↑
                </button>
                <button
                  type="button"
                  class="btn min-h-10 px-3"
                  :aria-label="`Move ${item.label} down`"
                  :disabled="busy || index === types.length - 1"
                  @click="move(index, 1)"
                >
                  ↓
                </button>
              </div>
            </td>
            <td class="px-4 py-2 font-number text-3xl font-bold text-leaf">{{ item.prefix }}</td>
            <td class="px-4 py-2 text-lg font-semibold">{{ item.label }}</td>
            <td class="px-4 py-2">{{ item.needsMember ? 'Required' : 'Optional' }}</td>
            <td class="px-4 py-2">{{ item.needsAmount ? 'With amount' : 'None' }}</td>
            <td class="px-4 py-2" :class="{ 'font-semibold text-ribbon': !item.active }">
              {{ item.active ? 'Shown' : 'Hidden' }}
            </td>
            <td class="px-4 py-2">
              <div class="flex justify-end gap-2">
                <button type="button" class="btn min-h-10 px-3" :disabled="busy" @click="edit(item)">Edit</button>
                <button type="button" class="btn min-h-10 w-20 px-3" :disabled="busy" @click="toggle(item)">
                  {{ item.active ? 'Hide' : 'Show' }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="mt-4 text-muted">
      Hidden transactions cannot be chosen any more, but their old tickets are kept. Change a prefix
      outside office hours, because printed tickets keep the old letter. Give a new transaction to
      your tellers in the Tellers tab, otherwise nobody can call it.
    </p>

    <TransactionForm
      v-if="editing"
      :key="editing.item?.code ?? 'new'"
      :transaction="editing.item"
      :error="error"
      :busy="busy"
      @save="save"
      @close="editing = undefined"
    />
</template>

<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue';
import { ApiError, errorMessage } from '@/shared/http';
import { useToast } from '@/shared/useToast';
import { createTransactionsApi, type TransactionInput, type TransactionType } from '../transactions.api';
import TransactionForm from './TransactionForm.vue';

const props = defineProps<{ pin: string }>();
const emit = defineEmits<{ locked: [message: string] }>();

const columns = ['Order', 'Prefix', 'Transaction', 'Member number', 'Amount', 'Button'];

const api = createTransactionsApi(() => props.pin);
const toast = useToast();

const types = shallowRef<TransactionType[]>([]);
const editing = shallowRef<{ item?: TransactionType }>();
const error = ref('');
const busy = ref(false);

/** Runs one change and shows the new list. Gives back true when it worked. */
async function run(action: () => Promise<TransactionType[]>): Promise<boolean> {
  if (busy.value) return false;
  busy.value = true;
  error.value = '';
  try {
    types.value = await action();
    return true;
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 401) emit('locked', cause.message);
    error.value = errorMessage(cause);
    return false;
  } finally {
    busy.value = false;
  }
}

onMounted(() => run(api.list));

function edit(item?: TransactionType) {
  error.value = '';
  editing.value = { item };
}

async function save(input: TransactionInput) {
  const code = editing.value?.item?.code;
  const saved = await run(() => (code ? api.update(code, input) : api.create(input)));
  if (!saved) return;
  editing.value = undefined;
  toast.show(`${input.label} saved`);
}

async function toggle({ code, ...item }: TransactionType) {
  const active = !item.active;
  if (await run(() => api.update(code, { ...item, active }))) {
    toast.show(`${item.label} is ${active ? 'shown' : 'hidden'}`);
  }
}

function move(index: number, step: number) {
  const codes = types.value.map((item) => item.code);
  const [code] = codes.splice(index, 1);
  codes.splice(index + step, 0, code!);
  void run(() => api.reorder(codes));
}
</script>
