/** The small part of the YouTube player API that is used here. */
export interface YouTubePlayer {
  mute(): void;
  unMute(): void;
  playVideo(): void;
  destroy(): void;
}

interface YouTubeApi {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      width: string;
      height: string;
      playerVars: Record<string, string | number>;
      events: {
        onReady: () => void;
        onStateChange: (event: { data: number }) => void;
        onError: () => void;
      };
    },
  ) => YouTubePlayer;
}

declare global {
  interface Window {
    YT?: YouTubeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export const YouTubeState = { Ended: 0, Playing: 1 } as const;

let loading: Promise<YouTubeApi> | null = null;

/** Loads YouTube's player script once. Needs an internet connection. */
export function loadYouTube(): Promise<YouTubeApi> {
  loading ??= new Promise<YouTubeApi>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      script.remove();
      loading = null; // try again next time
      reject(new Error('YouTube could not be loaded'));
    };
    document.head.append(script);
  });
  return loading;
}
