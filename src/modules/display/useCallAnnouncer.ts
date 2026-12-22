import { computed, onUnmounted, ref, shallowRef } from 'vue';
import { useSavedValue } from '@/shared/useSavedValue';
import type { ServingEntry } from './display.api';
import { listVoices } from './voices';

const SHOW_MS = 5000;
const CHIME_MS = 1900;
/** Go on after this time when the browser never reports that it finished speaking. */
const SPEECH_LIMIT_MS = 12_000;

/** What the voice says. Change the wording here. */
function callText({ express, prefix, number, tellerWindow }: ServingEntry): string {
  const letters = [...prefix].join(' '); // read letter by letter
  return `Now serving ${express ? 'priority lane, ' : ''}${letters} ${number}, at ${tellerWindow}`;
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Shows called numbers one at a time over the whole screen, with a chime and
 * the voice built into the browser when sound is on.
 */
export function useCallAnnouncer() {
  const soundOn = ref(false);
  const calling = shallowRef<ServingEntry>();
  const pending: ServingEntry[] = [];
  const voices = shallowRef(listVoices());
  const savedVoice = useSavedValue('queue.voice');
  /** Name of the voice in use: the chosen one, or the best one of this computer. */
  const voiceName = computed({
    get: () =>
      voices.value.find((voice) => voice.name === savedVoice.value)?.name ??
      voices.value[0]?.name ??
      '',
    set: (name) => {
      savedVoice.value = name;
      if (soundOn.value && !calling.value) {
        window.speechSynthesis?.cancel();
        void speak('Now serving D 1, at Teller 1');
      }
    },
  });
  let audio: AudioContext | undefined;
  let closed = false;
  let speaking: SpeechSynthesisUtterance | undefined; // kept so Chrome does not drop its events

  // Browsers load their voices a moment after the page opens.
  const updateVoices = () => (voices.value = listVoices());
  window.speechSynthesis?.addEventListener('voiceschanged', updateVoices);

  /** Resolves when the sentence has been spoken: false when this voice failed. */
  function speakWith(text: string, voice: SpeechSynthesisVoice | undefined): Promise<boolean> {
    const spoken = new Promise<boolean>((resolve) => {
      speaking = new SpeechSynthesisUtterance(text);
      speaking.voice = voice ?? null;
      speaking.lang = voice?.lang ?? 'en-US';
      speaking.rate = 0.92;
      speaking.onend = () => resolve(true);
      speaking.onerror = ({ error }) => resolve(error === 'canceled' || error === 'interrupted');
      window.speechSynthesis.speak(speaking);
    });
    return Promise.race([spoken, wait(SPEECH_LIMIT_MS).then(() => true)]);
  }

  async function speak(text: string): Promise<void> {
    if (!('speechSynthesis' in window)) return;
    const voice = voices.value.find((item) => item.name === voiceName.value);
    if (await speakWith(text, voice)) return;
    // The most natural voices need internet. Use one that is on this computer instead.
    await speakWith(text, voices.value.find((item) => item.localService));
  }

  /** Four soft bell tones, like an airport announcement. */
  function chime() {
    if (!audio) return;
    const start = audio.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
      const at = start + index * 0.28;
      // The second, quieter tone makes it sound like a bell.
      for (const [multiple, loudness] of [[1, 0.28], [2, 0.06]] as const) {
        const tone = audio!.createOscillator();
        const volume = audio!.createGain();
        tone.frequency.value = frequency * multiple;
        volume.gain.setValueAtTime(0.0001, at);
        volume.gain.exponentialRampToValueAtTime(loudness, at + 0.02);
        volume.gain.exponentialRampToValueAtTime(0.0001, at + 1.1);
        tone.connect(volume).connect(audio!.destination);
        tone.start(at);
        tone.stop(at + 1.15);
      }
    });
  }

  /** Browsers only allow sound after someone clicks the page. */
  function enableSound() {
    audio ??= new AudioContext();
    void audio.resume();
    soundOn.value = true;
    chime();
  }

  async function sayCall(entry: ServingEntry) {
    if (!soundOn.value) return;
    chime();
    await wait(CHIME_MS);
    if (closed) return;
    await speak(callText(entry));
  }

  /** Shows the waiting calls one by one. Each stays until the voice is finished. */
  async function showPending() {
    while (!closed && pending.length > 0) {
      const entry = pending.shift()!;
      calling.value = entry;
      await Promise.all([wait(SHOW_MS), sayCall(entry)]);
    }
    calling.value = undefined;
  }

  function announce(entry: ServingEntry) {
    pending.push(entry);
    if (!calling.value) void showPending();
  }

  onUnmounted(() => {
    closed = true;
    window.speechSynthesis?.removeEventListener('voiceschanged', updateVoices);
    window.speechSynthesis?.cancel();
    void audio?.close();
  });

  return { soundOn, calling, voices, voiceName, enableSound, announce };
}
