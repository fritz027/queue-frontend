import type { Teller } from '@/modules/tellers/tellers.api';
import { http } from '@/shared/http';
import type { NewTicket, QueueOptions, Ticket, TicketProgress } from './queue.types';

export type TicketAction = 'recall' | 'serve' | 'skip' | 'requeue';

export const queueApi = {
  options: () => http.get<QueueOptions>('/queue/options'),
  list: () => http.get<{ teller: Teller; tickets: Ticket[] }>('/queue'),
  waiting: () => http.get<Record<string, number>>('/queue/waiting'),
  progress: (id: string) => http.get<TicketProgress>(`/queue/${id}/progress`),
  issue: (ticket: NewTicket) => http.post<Ticket>('/queue', ticket),
  callNext: () => http.post<Ticket>('/queue/call-next'),
  call: (id: string) => http.post<Ticket>(`/queue/${id}/call`),
  act: (id: string, action: TicketAction) => http.post<Ticket>(`/queue/${id}/${action}`),
};
