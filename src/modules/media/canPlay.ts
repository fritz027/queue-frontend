/** Checks a chosen video before the upload: not every MP4 can be played by a browser. */
export function canPlayVideo(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);
    const finish = (result: boolean) => {
      window.clearTimeout(timer);
      video.removeAttribute('src');
      URL.revokeObjectURL(url);
      resolve(result);
    };
    const timer = window.setTimeout(() => finish(true), 15_000); // unsure: let the person try
    video.preload = 'auto';
    video.muted = true;
    // Width 0 means that only the sound can be played.
    video.oncanplay = () => finish(video.videoWidth > 0);
    video.onerror = () => finish(false);
    video.src = url;
  });
}
