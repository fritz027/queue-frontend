/*
 * Bisaya (Cebuano) wording for the calls. Numbers are written as words, because
 * the voice would otherwise read digits in its own language.
 */

import type { ServingEntry } from './display.api';

const SMALL = [
  '', 'uno', 'dos', 'tres', 'kuwatro', 'singko', 'sais', 'siyete', 'otso', 'nuwebe',
  'diyes', 'onse', 'dose', 'trese', 'katorse', 'kinse', 'disisais', 'disisiyete', 'disiotso', 'disinuwebe',
];
const TENS = [
  '', '', 'baynte', 'traynta', 'kuwarenta', 'singkuwenta', 'saysenta', 'sitenta', 'otsenta', 'nobenta',
];

function belowHundred(value: number): string {
  if (value < 20) return SMALL[value]!;
  const tens = TENS[Math.floor(value / 10)]!;
  const ones = value % 10;
  if (ones === 0) return tens;
  return value < 30 ? `${tens} ${SMALL[ones]}` : `${tens} i ${SMALL[ones]}`;
}

function belowThousand(value: number): string {
  const hundreds = Math.floor(value / 100);
  const rest = belowHundred(value % 100);
  if (hundreds === 0) return rest;
  if (value === 100) return 'siyen';
  const name =
    hundreds === 1 ? 'siyento' : hundreds === 5 ? 'kinyentos' : `${SMALL[hundreds]} siyentos`;
  return `${name} ${rest}`.trim();
}

/** 25 -> "baynte singko" */
export function bisayaNumber(value: number): string {
  if (value < 1 || value > 9999) return String(value);
  const thousands = Math.floor(value / 1000);
  const start = thousands === 0 ? '' : thousands === 1 ? 'mil' : `${SMALL[thousands]} mil`;
  return `${start} ${belowThousand(value % 1000)}`.trim();
}

/** What the voice says. Change the wording here. */
export function bisayaCall({ express, prefix, number, tellerWindow }: ServingEntry): string {
  const lane = express ? 'Priority lane, ' : '';
  const letters = [...prefix].join(' '); // read letter by letter
  const place = tellerWindow.replace(/\d+/g, (digits) => bisayaNumber(Number(digits)));
  return `${lane}numero ${letters} ${bisayaNumber(number)}, palihug adto sa ${place}`;
}
