import type { Teller } from '@/modules/tellers/tellers.api';
import { http } from '@/shared/http';

type SessionReply = { teller: Teller | null };

export const authApi = {
  me: () => http.get<SessionReply>('/auth/me'),
  login: (username: string, password: string) =>
    http.post<SessionReply>('/auth/login', { username, password }),
  changePassword: (currentPassword: string, newPassword: string) =>
    http.post<SessionReply>('/auth/change-password', { currentPassword, newPassword }),
  logout: () => http.post<SessionReply>('/auth/logout'),
};
