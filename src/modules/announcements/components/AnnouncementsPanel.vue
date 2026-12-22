<template>
  <section>
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <h2 class="mr-auto text-2xl font-semibold">Moving text</h2>
      <button type="button" class="btn btn-primary" @click="edit()">Add text</button>
    </div>
    <p v-if="error && !editing && !removing" role="alert" class="mb-4 font-semibold text-ribbon">{{ error }}</p>

    <p v-if="loaded && messages.length === 0" class="rounded-lg border border-dashed border-line p-8 text-center text-muted">
      No text yet. Added text moves along the bottom of the display.
    </p>
    <ul v-else class="divide-y divide-line rounded-lg bg-white">
      <li v-for="(item, index) in messages" :key="item.id" class="flex flex-wrap items-center gap-4 px-4 py-3">
        <OrderButtons name="text" :index="index" :count="messages.length" :busy="busy" @move="(step) => apply(() => api.reorder(movedIds(messages, index, step)))" />
        <p class="min-w-60 flex-1 text-lg">
          {{ item.message }}
          <span v-if="!item.active" class="font-semibold text-ribbon">(hidden)</span>
        </p>
        <div class="flex gap-2">
          <button type="button" class="btn min-h-10 px-3" :disabled="busy" @click="edit(item)">Edit</button>
          <button type="button" class="btn min-h-10 w-20 px-3" :disabled="busy" @click="apply(() => api.update(item.id, { message: item.message, active: !item.active }))">
            {{ item.active ? 'Hide' : 'Show' }}
          </button>
          <button type="button" class="btn min-h-10 px-3" :disabled="busy" @click="ask(item)">Delete</button>
        </div>
      </li>
    </ul>

    <TextDialog
      v-if="editing"
      :title="editing.item ? 'Edit text' : 'Add text'"
      label="Text"
      :value="editing.item?.message ?? ''"
      :max="300"
      multiline
      :error="error"
      :busy="busy"
      @save="save"
      @cancel="editing = undefined"
    />
    <ConfirmDialog v-if="removing" title="Delete text" action="Delete text" :error="error" :busy="busy" @confirm="remove" @cancel="removing = undefined">
      {{ removing.message }}
    </ConfirmDialog>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref, shallowRef } from 'vue';
import ConfirmDialog from '@/shared/ConfirmDialog.vue';
import OrderButtons from '@/shared/OrderButtons.vue';
import TextDialog from '@/shared/TextDialog.vue';
import { movedIds, useMaintenanceAction } from '@/shared/useMaintenanceAction';
import { createAnnouncementsApi, type Announcement } from '../announcements.api';

const props = defineProps<{ pin: string }>();
const emit = defineEmits<{ locked: [message: string] }>();

const api = createAnnouncementsApi(() => props.pin);
const { error, busy, run } = useMaintenanceAction((message) => emit('locked', message));

const messages = shallowRef<Announcement[]>([]);
const loaded = ref(false);
const editing = shallowRef<{ item?: Announcement }>();
const removing = shallowRef<Announcement>();

async function apply(action: () => Promise<Announcement[]>): Promise<boolean> {
  const list = await run(action);
  if (list) {
    messages.value = list;
    loaded.value = true;
  }
  return !!list;
}

function edit(item?: Announcement) {
  error.value = '';
  editing.value = { item };
}

function ask(item: Announcement) {
  error.value = '';
  removing.value = item;
}

async function save(text: string) {
  const item = editing.value?.item;
  const message = text.replace(/\s+/g, ' '); // the display shows it on one line
  const saved = await apply(() =>
    item ? api.update(item.id, { message, active: item.active }) : api.create(message),
  );
  if (saved) editing.value = undefined;
}

async function remove() {
  if (await apply(() => api.remove(removing.value!.id))) removing.value = undefined;
}

onMounted(() => apply(api.list));
</script>
