import { onMounted, ref } from 'vue';
import { errorMessage } from '@/shared/http';
import { queueApi } from './queue.api';
import type { QueueOptions } from './queue.types';

/** The transaction types and teller windows set up on the server. */
export function useQueueOptions() {
  const options = ref<QueueOptions>({ tranTypes: [], tellerWindows: [] });
  const optionsError = ref('');

  async function loadOptions() {
    optionsError.value = '';
    try {
      options.value = await queueApi.options();
    } catch (error) {
      optionsError.value = errorMessage(error);
    }
  }

  const tranLabel = (code: string | null) =>
    options.value.tranTypes.find((type) => type.code === code)?.label ?? code ?? 'Not set';

  onMounted(loadOptions);

  return { options, optionsError, loadOptions, tranLabel };
}
