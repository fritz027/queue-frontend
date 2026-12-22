import { ref } from 'vue';
import { http } from '@/shared/http';
import { pinHeader } from '@/shared/useMaintenanceAction';

export interface LicenseStatus {
  /** Last day, "2027-01-21". null = no end */
  until: string | null;
  contact: string;
  ended: boolean;
  daysLeft: number | null;
}

/** Shared by the whole app. Stays empty while the server cannot be reached, which blocks nothing. */
export const license = ref<LicenseStatus>();

export async function loadLicense() {
  license.value = await http.get<LicenseStatus>('/license');
}

export async function saveLicense(code: string, pin: string) {
  license.value = await http.put<LicenseStatus>('/license', { code }, pinHeader(pin));
  return license.value;
}

/** "2027-01-21" -> "January 21, 2027" */
export const longDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { dateStyle: 'long' });

export const daysText = (days: number) => (days === 1 ? 'Last day' : `${days} days left`);
