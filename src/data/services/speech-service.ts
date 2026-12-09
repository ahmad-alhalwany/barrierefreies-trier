export interface SpeechOptions {
  lang?: string;
  voiceURI?: string;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

export function getAvailableVoices(langPrefix?: string): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return [];
  const all = window.speechSynthesis.getVoices();
  if (!langPrefix) return all;
  const lower = langPrefix.toLowerCase().slice(0, 2);
  const matching = all.filter((v) => v.lang.toLowerCase().startsWith(lower));
  return matching.length > 0 ? matching : all;
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

export function pauseSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  }
}

function pickVoice(
  targetLang: string,
  voiceURI?: string
): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return undefined;

  if (voiceURI) {
    const exact = voices.find((v) => v.voiceURI === voiceURI);
    if (exact) return exact;
  }

  const lower = targetLang.toLowerCase();
  const prefix = lower.slice(0, 2);

  return (
    voices.find((v) => v.lang.toLowerCase() === lower) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-`)) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix))
  );
}

export function speakText(text: string, options: SpeechOptions = {}): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    return false;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  const targetLang = options.lang ?? "de-DE";

  const dispatchSpeak = () => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLang;
    utterance.rate = options.rate ?? 0.95;
    utterance.pitch = options.pitch ?? 1.0;

    const voice = pickVoice(targetLang, options.voiceURI);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }

    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = () => options.onError?.();

    if (synth.paused) {
      synth.resume();
    }
    synth.speak(utterance);
  };

  if (synth.getVoices().length === 0) {
    let spoken = false;
    const handleVoices = () => {
      if (spoken) return;
      spoken = true;
      synth.removeEventListener("voiceschanged", handleVoices);
      dispatchSpeak();
    };
    synth.addEventListener("voiceschanged", handleVoices);
    window.setTimeout(() => {
      if (!spoken) {
        spoken = true;
        synth.removeEventListener("voiceschanged", handleVoices);
        dispatchSpeak();
      }
    }, 250);
  } else {
    dispatchSpeak();
  }

  return true;
}
