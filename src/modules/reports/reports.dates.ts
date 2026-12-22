import type { DateRange } from './reports.api';

const toText = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

/** The buttons for dates that are used often. */
export function datePresets(now = new Date()): { label: string; range: DateRange }[] {
  const [year, month, day] = [now.getFullYear(), now.getMonth(), now.getDate()];
  const range = (from: Date, to: Date) => ({ from: toText(from), to: toText(to) });
  return [
    { label: 'Today', range: range(now, now) },
    { label: 'Yesterday', range: range(new Date(year, month, day - 1), new Date(year, month, day - 1)) },
    { label: 'This month', range: range(new Date(year, month, 1), now) },
    { label: 'Last month', range: range(new Date(year, month - 1, 1), new Date(year, month, 0)) },
  ];
}

/** 2026-12-22 -> Tue, Dec 22, 2026 */
export function formatDay(day: string): string {
  return new Date(`${day}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDuration(seconds: number | null): string {
  if (seconds === null) return '-';
  const minutes = Math.round(seconds / 60);
  if (minutes < 1) return 'Under 1 min';
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}
