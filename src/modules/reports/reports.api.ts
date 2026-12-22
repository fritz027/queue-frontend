import type { Ticket } from '@/modules/queue/queue.types';
import { http } from '@/shared/http';

export interface DateRange {
  from: string;
  to: string;
}

export interface ReportLine {
  name: string;
  tickets: number;
  priority: number;
  served: number;
  skipped: number;
  unfinished: number;
  averageSeconds: number | null;
  amount: number;
}

export interface ReportSummary extends DateRange {
  total: ReportLine;
  byTransaction: ReportLine[];
  byTeller: ReportLine[];
  byDay: ReportLine[];
}

export function createReportsApi(pin: () => string) {
  const headers = () => ({ 'x-maintenance-pin': encodeURIComponent(pin()) });
  const query = ({ from, to }: DateRange) => new URLSearchParams({ from, to }).toString();
  return {
    summary: (range: DateRange) => http.get<ReportSummary>(`/reports?${query(range)}`, headers()),
    tickets: (range: DateRange, page: number) =>
      http.get<{ pageSize: number; tickets: Ticket[] }>(
        `/reports/tickets?${query(range)}&page=${page}`,
        headers(),
      ),
    file: (range: DateRange) => http.getFile(`/reports/file?${query(range)}`, headers()),
  };
}
