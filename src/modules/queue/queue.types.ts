export const TicketStatus = {
  Waiting: 0,
  Serving: 1,
  Served: 2,
  Skipped: 3,
} as const;

export type TicketStatus = (typeof TicketStatus)[keyof typeof TicketStatus];


export interface Ticket {
  id: string;
  queuedAt: string;
  memberNo: string;
  queueNo: number;
  /** The number people see, for example L12 or P-L3. */
  label: string;
  /** Senior citizen, PWD or pregnant */
  express: boolean;
  amount: number;
  tranType: string | null;
  tellerWindow: string | null;
  servedAt: string | null;
  status: TicketStatus;
  waitSeconds: number;
}

export interface TicketProgress {
  status: TicketStatus;
  tellerWindow: string | null;
  ahead: number;
}

export interface TranType {
  code: string;
  label: string;
  prefix: string;
  needsAmount: boolean;
  needsMember: boolean;
}

export interface QueueOptions {
  tranTypes: TranType[];
  tellerWindows: string[];
}

export interface NewTicket {
  memberNo: string;
  tranType: string;
  express: boolean;
  amount: number;
}
