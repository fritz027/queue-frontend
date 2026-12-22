import { ref } from 'vue';
import type { Teller } from '@/modules/tellers/tellers.api';
import { ApiError } from '@/shared/http';
import { authApi } from './auth.api';

// Shared by the page and the menu in the header.
const teller = ref<Teller | null>(null);
const notice = ref('');
const changing = ref(false);

function setTeller(value: Teller | null, message = '') {
  teller.value = value;
  notice.value = message;
  changing.value = false;
}

/** The teller who is logged in on this computer. */
export function useSession() {
  /** Passes a request on, and shows the login form again when the login has ended. */
  async function guard<T>(request: Promise<T>): Promise<T> {
    try {
      return await request;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401 && teller.value) {
        setTeller(null, 'Your login has ended. Please log in again.');
      }
      throw error;
    }
  }

  async function logout() {
    await authApi.logout().catch(() => undefined);
    setTeller(null);
  }

  return { teller, notice, changing, setTeller, guard, logout };
}
