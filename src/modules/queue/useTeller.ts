import { computed, ref, watch } from 'vue';
import { useSession } from '@/modules/auth/useSession';
import { ApiError, errorMessage } from '@/shared/http';
import { usePolling } from '@/shared/usePolling';
import { useToast } from '@/shared/useToast';
import { queueApi } from './queue.api';
import { TicketStatus, type Ticket } from './queue.types';
import { useQueueOptions } from './useQueueOptions';

/** Everything a teller can do. Used by the Teller page and by the small desktop window. */
export function useTeller() {
  const { teller, guard } = useSession();
  const { options, optionsError, loadOptions, tranLabel } = useQueueOptions();
  const { data, error: loadError, refresh } = usePolling(() => guard(queueApi.list()), 3000);
  const tickets = computed(() => data.value?.tickets);

  // The supervisor may change the window or transactions while the teller is logged in.
  watch(data, (value) => {
    if (value && teller.value) teller.value = value.teller;
  });
  const tellerWindow = computed(() => teller.value?.tellerWindow ?? '');
  const allowedNames = computed(
    () =>
      options.value.tranTypes
        .filter((type) => teller.value?.tranTypes.includes(type.code))
        .map((type) => type.label)
        .join(', ') || 'no transactions yet',
  );

  const actionError = ref('');
  const busy = ref(false);
  const toast = useToast();

  const withStatus = (status: TicketStatus) =>
    (tickets.value ?? []).filter((ticket) => ticket.status === status);

  const waiting = computed(() =>
    withStatus(TicketStatus.Waiting).filter((ticket) => !teller.value?.priorityOnly || ticket.express),
  );
  const skipped = computed(() => withStatus(TicketStatus.Skipped));
  const servedCount = computed(
    () =>
      withStatus(TicketStatus.Served).filter((ticket) => ticket.tellerWindow === tellerWindow.value)
        .length,
  );
  const current = computed(() =>
    withStatus(TicketStatus.Serving).find((ticket) => ticket.tellerWindow === tellerWindow.value),
  );

  /** Runs one action at a time, shows its error, then reloads the queue. */
  async function run(action: () => Promise<unknown>) {
    if (busy.value) return;
    busy.value = true;
    actionError.value = '';
    try {
      await guard(action());
    } catch (error) {
      actionError.value = errorMessage(error);
    }
    await refresh();
    busy.value = false;
  }

  async function callNext() {
    const ticket = await queueApi.callNext();
    toast.show(`Number ${ticket.label} called`);
  }

  /** Calls the chosen ticket, or the next one in line. */
  function call(ticket?: Ticket) {
    if (!tellerWindow.value || current.value) return;
    if (!ticket) {
      if (waiting.value.length > 0) void run(callNext);
      return;
    }
    void run(async () => {
      await queueApi.call(ticket.id);
      toast.show(`Number ${ticket.label} called`);
    });
  }

  function finish(thenCallNext: boolean) {
    const ticket = current.value;
    if (!ticket) return;
    void run(async () => {
      await queueApi.act(ticket.id, 'serve');
      toast.show(`Number ${ticket.label} finished`);
      if (!thenCallNext) return;
      await callNext().catch((error) => {
        // An empty queue is not a problem: the window is simply free.
        if (!(error instanceof ApiError && error.status === 404)) throw error;
      });
    });
  }

  function recall() {
    const ticket = current.value;
    if (!ticket) return;
    void run(async () => {
      await queueApi.act(ticket.id, 'recall');
      toast.show(`Number ${ticket.label} called again`);
    });
  }

  function skip() {
    const ticket = current.value;
    if (!ticket) return;
    void run(async () => {
      await queueApi.act(ticket.id, 'skip');
      toast.show(`Number ${ticket.label} skipped`, 'Undo', () => requeue(ticket));
    });
  }

  function requeue(ticket: Ticket) {
    void run(async () => {
      await queueApi.act(ticket.id, 'requeue');
      toast.show(`Number ${ticket.label} is back in the queue`);
    });
  }

  /** The main button: finishes the current number, if any, and calls the next one. */
  const next = () => (current.value ? finish(true) : call());

  return {
    teller,
    tellerWindow,
    allowedNames,
    tickets,
    waiting,
    skipped,
    current,
    servedCount,
    tranLabel,
    busy,
    error: computed(() => optionsError.value || actionError.value || loadError.value),
    optionsError,
    loadOptions,
    next,
    call,
    finish,
    recall,
    skip,
    requeue,
  };
}
