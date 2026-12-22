import { http } from '@/shared/http';

export type Ad =
  | { type: 'video' | 'image'; url: string }
  | { type: 'youtube'; videoId: string };

export const adsApi = {
  list: () => http.get<Ad[]>('/ads'),
};
