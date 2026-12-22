<template>
  <section>
    <div class="mb-4 flex flex-wrap items-center gap-3">
      <h2 class="mr-auto text-2xl font-semibold">Videos and pictures</h2>
      <button type="button" class="btn" :disabled="busy" @click="openYouTube">Add YouTube link</button>
      <button type="button" class="btn btn-primary" :disabled="busy" @click="picker?.click()">Upload video or picture</button>
      <input ref="picker" type="file" class="hidden" multiple accept=".mp4,.webm,.jpg,.jpeg,.png,.webp,.gif" @change="choose" />
    </div>

    <div v-if="uploading" class="mb-4 rounded-lg bg-white p-4" role="status">
      <p class="mb-2 font-semibold">{{ uploading.text }}</p>
      <progress class="h-3 w-full accent-leaf" max="100" :value="uploading.percent" />
      <p class="mt-1 text-muted">{{ uploading.percent }}%. Keep this page open.</p>
    </div>
    <p v-if="error && !dialogOpen" role="alert" class="mb-4 font-semibold text-ribbon">{{ error }}</p>

    <p v-if="loaded && items.length === 0" class="rounded-lg border border-dashed border-line p-8 text-center text-muted">
      No videos yet. Without videos, the numbers fill the whole display.
    </p>
    <ul v-else class="divide-y divide-line rounded-lg bg-white">
      <li v-for="(item, index) in items" :key="item.id" class="flex flex-wrap items-center gap-4 px-4 py-3">
        <OrderButtons :name="item.title" :index="index" :count="items.length" :busy="busy" @move="(step) => apply(() => api.reorder(movedIds(items, index, step)))" />
        <div class="aspect-video w-36 shrink-0 overflow-hidden rounded bg-black">
          <video v-if="item.type === 'video' && item.available" class="size-full object-contain" :src="`${item.url}#t=1`" preload="metadata" muted />
          <img v-else-if="item.type === 'image' && item.available" class="size-full object-contain" :src="item.url" alt="" loading="lazy" />
        </div>
        <div class="min-w-48 flex-1">
          <p class="text-lg font-semibold wrap-anywhere">{{ item.title }}</p>
          <p class="text-muted">
            {{ TYPE_NAME[item.type] }}
            <span v-if="!item.active" class="font-semibold text-ribbon">(hidden)</span>
            <span v-if="!item.available" class="font-semibold text-ribbon">(file is missing)</span>
          </p>
        </div>
        <div class="flex gap-2">
          <button type="button" class="btn min-h-10 px-3" :disabled="busy" @click="rename(item)">Rename</button>
          <button type="button" class="btn min-h-10 w-20 px-3" :disabled="busy" @click="apply(() => api.update(item.id, { title: item.title, active: !item.active }))">
            {{ item.active ? 'Hide' : 'Show' }}
          </button>
          <button type="button" class="btn min-h-10 px-3" :disabled="busy" @click="ask(item)">Delete</button>
        </div>
      </li>
    </ul>
    <p class="mt-3 text-muted">
      MP4 (H.264) or WebM videos, and JPG, PNG, WebP or GIF pictures, up to 1 GB each. The display
      follows changes within 30 seconds.
    </p>

    <ModalDialog v-if="youtube" title="Add YouTube link" @close="youtube = undefined">
      <form class="space-y-5" @submit.prevent="saveYouTube">
        <div>
          <label class="label" for="youtube-link">YouTube link</label>
          <input id="youtube-link" v-model.trim="youtube.link" type="url" class="field" maxlength="500" autocomplete="off" autofocus required />
        </div>
        <div>
          <label class="label" for="youtube-title">Title</label>
          <input id="youtube-title" v-model.trim="youtube.title" class="field" maxlength="100" autocomplete="off" required />
        </div>
        <p class="text-muted">The TV computer needs internet to play it.</p>
        <p v-if="error" role="alert" class="font-semibold text-ribbon">{{ error }}</p>
        <div class="flex justify-end gap-3">
          <button type="button" class="btn" @click="youtube = undefined">Cancel</button>
          <button class="btn btn-primary" :disabled="busy">Add video</button>
        </div>
      </form>
    </ModalDialog>
    <TextDialog v-if="renaming" title="Rename" label="Title" :value="renaming.title" :max="100" :error="error" :busy="busy" @save="saveTitle" @cancel="renaming = undefined" />
    <ConfirmDialog v-if="removing" title="Delete" action="Delete" :error="error" :busy="busy" @confirm="remove" @cancel="removing = undefined">
      {{ removing.title }} will be removed from the display<template v-if="removing.type !== 'youtube'"> and its file deleted from the server. This cannot be undone</template>.
    </ConfirmDialog>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, shallowRef } from 'vue';
import ConfirmDialog from '@/shared/ConfirmDialog.vue';
import ModalDialog from '@/shared/ModalDialog.vue';
import OrderButtons from '@/shared/OrderButtons.vue';
import TextDialog from '@/shared/TextDialog.vue';
import { movedIds, useMaintenanceAction } from '@/shared/useMaintenanceAction';
import { useToast } from '@/shared/useToast';
import { canPlayVideo } from '../canPlay';
import { createMediaApi, MAX_UPLOAD_BYTES, type MediaRow } from '../media.api';

const props = defineProps<{ pin: string }>();
const emit = defineEmits<{ locked: [message: string] }>();

const TYPE_NAME = { video: 'Video', image: 'Picture, 10 seconds', youtube: 'YouTube' };

const api = createMediaApi(() => props.pin);
const { error, busy, run } = useMaintenanceAction((message) => emit('locked', message));
const toast = useToast();

const picker = ref<HTMLInputElement>();
const items = shallowRef<MediaRow[]>([]);
const loaded = ref(false);
const uploading = ref<{ text: string; percent: number }>();
const youtube = ref<{ link: string; title: string }>();
const renaming = shallowRef<MediaRow>();
const removing = shallowRef<MediaRow>();
const dialogOpen = computed(() => !!(youtube.value || renaming.value || removing.value));

async function apply(action: () => Promise<MediaRow[]>): Promise<boolean> {
  const list = await run(action);
  if (list) {
    items.value = list;
    loaded.value = true;
  }
  return !!list;
}

/** Uploads the chosen files one after another. */
async function choose() {
  const files = [...(picker.value?.files ?? [])];
  picker.value!.value = ''; // so the same file can be chosen again
  for (const [index, file] of files.entries()) {
    const count = files.length > 1 ? ` (${index + 1} of ${files.length})` : '';
    uploading.value = reactive({ text: `Uploading ${file.name}${count}`, percent: 0 });
    const saved = await apply(async () => {
      if (file.size > MAX_UPLOAD_BYTES) throw new Error(`${file.name} is larger than 1 GB.`);
      if (/\.(mp4|webm)$/i.test(file.name) && !(await canPlayVideo(file))) {
        throw new Error(`This browser cannot play ${file.name}. Save it as MP4 with H.264 and try again.`);
      }
      return api.upload(file, (percent) => {
        if (uploading.value) uploading.value.percent = percent;
      });
    });
    if (!saved) break;
    toast.show(`${file.name} uploaded`);
  }
  uploading.value = undefined;
}

function openYouTube() {
  error.value = '';
  youtube.value = { link: '', title: '' };
}

async function saveYouTube() {
  const { link, title } = youtube.value!;
  if (await apply(() => api.addYouTube(link, title))) youtube.value = undefined;
}

function rename(item: MediaRow) {
  error.value = '';
  renaming.value = item;
}

async function saveTitle(title: string) {
  const { id, active } = renaming.value!;
  if (await apply(() => api.update(id, { title, active }))) renaming.value = undefined;
}

function ask(item: MediaRow) {
  error.value = '';
  removing.value = item;
}

async function remove() {
  if (await apply(() => api.remove(removing.value!.id))) removing.value = undefined;
}

onMounted(() => apply(api.list));
</script>
