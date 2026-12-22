import { ApiError, http } from '@/shared/http';
import { pinHeader } from '@/shared/useMaintenanceAction';

export type MediaItem =
  | { type: 'video' | 'image'; url: string }
  | { type: 'youtube'; videoId: string };

/** A row on the Maintenance screen */
export interface MediaRow {
  id: number;
  title: string;
  type: 'video' | 'image' | 'youtube';
  source: string;
  url?: string;
  active: boolean;
  /** false when the file is gone from the server */
  available: boolean;
}

export const MAX_UPLOAD_BYTES = 1024 ** 3;

/** For the wall display */
export const mediaApi = {
  list: () => http.get<MediaItem[]>('/media'),
};

/** For Maintenance */
export const createMediaApi = (pin: () => string) => ({
  list: () => http.get<MediaRow[]>('/media/all', pinHeader(pin())),
  addYouTube: (link: string, title: string) =>
    http.post<MediaRow[]>('/media/youtube', { link, title }, pinHeader(pin())),
  update: (id: number, input: { title: string; active: boolean }) =>
    http.put<MediaRow[]>(`/media/${id}`, input, pinHeader(pin())),
  remove: (id: number) => http.delete<MediaRow[]>(`/media/${id}`, pinHeader(pin())),
  reorder: (ids: number[]) => http.put<MediaRow[]>('/media/order', { ids }, pinHeader(pin())),

  /** Sends a file and reports the progress from 0 to 100. fetch() cannot report upload progress. */
  upload: (file: File, onProgress: (percent: number) => void) =>
    new Promise<MediaRow[]>((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('POST', `/api/media/upload?name=${encodeURIComponent(file.name)}`);
      request.setRequestHeader('Content-Type', 'application/octet-stream');
      for (const [name, value] of Object.entries(pinHeader(pin()))) request.setRequestHeader(name, value);
      request.responseType = 'json';
      request.upload.onprogress = (event) => onProgress(Math.floor((event.loaded / file.size) * 100));
      request.onerror = () => reject(new ApiError(0, 'The upload stopped. Check the network and try again.'));
      request.onload = () => {
        if (request.status === 201) resolve(request.response as MediaRow[]);
        else reject(new ApiError(request.status, request.response?.message ?? 'The upload failed.'));
      };
      request.send(file);
    }),
});
