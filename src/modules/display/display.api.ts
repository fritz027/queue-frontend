import { http } from '@/shared/http';

export interface ServingEntry {
  id: string;
  /** The number people see, for example L12 or P-L3. */
  label: string;
  express: boolean;
  prefix: string;
  /** The number without prefix. */
  number: number;
  tellerWindow: string;
  /** Changes each time the number is called again. */
  calledAt: number;
}

export interface DisplayBoard {
  serving: ServingEntry[];
  waiting: string[];
}

export const displayApi = {
  board: () => http.get<DisplayBoard>('/display'),
};
