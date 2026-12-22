/** Women's voices, most natural first. The names come from Edge, Chrome, Windows and Apple. */
const LADY_VOICES = [
  /\bAva\b.*Natural/i,
  /\bJenny\b.*Natural/i,
  /\bAria\b.*Natural/i,
  /\bEmma\b.*Natural/i,
  /\bMichelle\b.*Natural/i,
  /\bRosa\b.*Natural/i,
  /\b(Sonia|Libby|Natasha|Clara|Neerja|Luna|Emily|Molly|Ana)\b.*Natural/i,
  /\bSamantha\b/i,
  /Google US English/i,
  /Google UK English Female/i,
  /\b(Zira|Jenny|Aria|Hazel|Susan|Heera|Catherine|Linda|Karen|Moira|Tessa|Victoria)\b/i,
  /female/i,
];

const rank = (voice: SpeechSynthesisVoice) => {
  const index = LADY_VOICES.findIndex((pattern) => pattern.test(voice.name));
  return index === -1 ? LADY_VOICES.length : index;
};

/** The English lady voices of this computer, best first. All English voices when it has none. */
export function listVoices(): SpeechSynthesisVoice[] {
  if (!('speechSynthesis' in window)) return [];
  const english = window.speechSynthesis
    .getVoices()
    .filter((voice) => voice.lang.toLowerCase().startsWith('en'))
    .sort((a, b) => rank(a) - rank(b));
  const ladies = english.filter((voice) => rank(voice) < LADY_VOICES.length);
  return ladies.length > 0 ? ladies : english;
}

/** "Microsoft Ava Online (Natural) - English (United States)" -> "Ava (United States)" */
export function voiceLabel(voice: SpeechSynthesisVoice): string {
  const name = voice.name
    .replace(/^Microsoft /, '')
    .replace(/ Online \(Natural\)/, '')
    .replace(/ Desktop/, '');
  return name.replace(/ - English \((.+)\)$/, ' ($1)');
}
