<template>
  <div class="mb-6 flex flex-wrap items-center gap-3">
    <h2 class="mr-auto text-2xl font-semibold">Windows</h2>
    <button type="button" class="btn btn-primary" @click="edit()">Add window</button>
  </div>

  <p v-if="error && !editing" role="alert" class="mb-4 font-semibold text-ribbon">{{ error }}</p>

  <div class="relative overflow-x-auto rounded-lg bg-white">
    <table class="w-full text-left">
      <thead class="border-b border-line text-muted">
        <tr>
          <th v-for="title in ['Order', 'Window', 'Tellers', 'Status']" :key="title" class="px-4 py-3 font-medium">{{ title }}</th>
          <th class="px-4 py-3"><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody class="divide-y divide-line">
        <tr v-for="(item, index) in windows" :key="item.id">
          <td class="px-4 py-2">
            <OrderButtons :name="item.name" :index="index" :count="windows.length" :busy="busy" @move="(step) => apply(() => api.reorder(movedIds(windows, index, step)))" />
          </td>
          <td class="px-4 py-2 text-lg font-semibold whitespace-nowrap">{{ item.name }}</td>
          <td class="px-4 py-2">{{ item.tellers.join(', ') || 'None' }}</td>
          <td class="px-4 py-2" :class="{ 'font-semibold text-ribbon': !item.active }">{{ item.active ? 'In use' : 'Hidden' }}</td>
          <td class="px-4 py-2">
            <div class="flex justify-end gap-2">
              <button type="button" class="btn min-h-10 px-3" :disabled="busy" @click="edit(item)">Edit</button>
              <button type="button" class="btn min-h-10 w-20 px-3" :disabled="busy" @click="toggle(item)">{{ item.active ? 'Hide' : 'Show' }}</button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="mt-4 text-muted">
    The name is shown on the display and spoken in each call. A new name also changes for the tellers
    of that window. Older tickets in the reports keep the old name.
  </p>

  <TextDialog
    v-if="editing"
    :title="editing.item ? `Edit ${editing.item.name}` : 'Add window'"
    label="Window name"
    :value="editing.item?.name ?? ''"
    :max="20"
    :error="error"
    :busy="busy"
    @save="save"
    @cancel="editing = undefined"
  />
</template>

<script setup lang="ts">
import { onMounted, shallowRef } from 'vue';
import OrderButtons from '@/shared/OrderButtons.vue';
import TextDialog from '@/shared/TextDialog.vue';
import { movedIds, useMaintenanceAction } from '@/shared/useMaintenanceAction';
import { useToast } from '@/shared/useToast';
import { createWindowsApi, type TellerWindow } from '../windows.api';

const props = defineProps<{ pin: string }>();
const emit = defineEmits<{ locked: [message: string] }>();

const api = createWindowsApi(() => props.pin);
const { error, busy, run } = useMaintenanceAction((message) => emit('locked', message));
const toast = useToast();

const windows = shallowRef<TellerWindow[]>([]);
const editing = shallowRef<{ item?: TellerWindow }>();

/** Runs a change and shows the new list. Gives back true when it worked. */
async function apply(action: () => Promise<TellerWindow[]>): Promise<boolean> {
  const list = await run(action);
  if (list) windows.value = list;
  return !!list;
}

function edit(item?: TellerWindow) {
  error.value = '';
  editing.value = { item };
}

async function save(name: string) {
  const item = editing.value?.item;
  const saved = await apply(() =>
    item ? api.update(item.id, { name, active: item.active }) : api.create(name),
  );
  if (!saved) return;
  editing.value = undefined;
  toast.show(`${name} saved`);
}

const toggle = ({ id, name, active }: TellerWindow) =>
  apply(() => api.update(id, { name, active: !active }));

onMounted(() => apply(api.list));
</script>
