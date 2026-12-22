import { http } from '@/shared/http';
import { pinHeader } from '@/shared/useMaintenanceAction';

export interface TellerWindow {
  id: number;
  name: string;
  active: boolean;
  /** Names of the tellers who work there */
  tellers: string[];
}

export const createWindowsApi = (pin: () => string) => ({
  list: () => http.get<TellerWindow[]>('/windows', pinHeader(pin())),
  create: (name: string) => http.post<TellerWindow[]>('/windows', { name }, pinHeader(pin())),
  update: (id: number, input: { name: string; active: boolean }) =>
    http.put<TellerWindow[]>(`/windows/${id}`, input, pinHeader(pin())),
  reorder: (ids: number[]) =>
    http.put<TellerWindow[]>('/windows/order', { ids }, pinHeader(pin())),
});
