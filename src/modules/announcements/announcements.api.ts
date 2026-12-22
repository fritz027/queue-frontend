import { http } from '@/shared/http';
import { pinHeader } from '@/shared/useMaintenanceAction';

export interface Announcement {
  id: number;
  message: string;
  active: boolean;
}

/** For the wall display */
export const announcementsApi = {
  messages: () => http.get<string[]>('/announcements'),
};

/** For Maintenance */
export const createAnnouncementsApi = (pin: () => string) => ({
  list: () => http.get<Announcement[]>('/announcements/all', pinHeader(pin())),
  create: (message: string) =>
    http.post<Announcement[]>('/announcements', { message }, pinHeader(pin())),
  update: (id: number, input: { message: string; active: boolean }) =>
    http.put<Announcement[]>(`/announcements/${id}`, input, pinHeader(pin())),
  remove: (id: number) => http.delete<Announcement[]>(`/announcements/${id}`, pinHeader(pin())),
  reorder: (ids: number[]) =>
    http.put<Announcement[]>('/announcements/order', { ids }, pinHeader(pin())),
});
