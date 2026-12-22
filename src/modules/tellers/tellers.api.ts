import { http } from '@/shared/http';

export interface Teller {
  id: number;
  username: string;
  fullName: string;
  tellerWindow: string | null;
  /** true = calls only the priority lane */
  priorityOnly: boolean;
  /** Codes of the transactions this teller may call. */
  tranTypes: string[];
  mustChange: boolean;
  active: boolean;
  lastLogin: string | null;
}

export type TellerInput = Pick<
  Teller,
  'username' | 'fullName' | 'tellerWindow' | 'priorityOnly' | 'tranTypes'
>;

export interface TellersReply {
  tellers: Teller[];
  /** Only after adding a teller or resetting a password. Shown once. */
  temporaryPassword?: string;
}

/** Every call needs the maintenance PIN. */
export function createTellersApi(pin: () => string) {
  const headers = () => ({ 'x-maintenance-pin': encodeURIComponent(pin()) });
  return {
    list: () => http.get<TellersReply>('/tellers', headers()),
    create: (input: TellerInput) => http.post<TellersReply>('/tellers', input, headers()),
    update: (id: number, change: Omit<TellerInput, 'username'> & { active: boolean }) =>
      http.put<TellersReply>(`/tellers/${id}`, change, headers()),
    resetPassword: (id: number) =>
      http.post<TellersReply>(`/tellers/${id}/reset-password`, undefined, headers()),
  };
}
