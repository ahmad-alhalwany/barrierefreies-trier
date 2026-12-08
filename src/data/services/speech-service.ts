export interface SpeechOptions {
  lang?: string;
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

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

function pickVoice(targetLang: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return undefined;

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

    const voice = pickVoice(targetLang);
    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = () => options.onError?.();

    // Chromium/Edge workaround: ensure synth isn't stuck in paused state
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
    // Fallback timeout if browser doesn't fire voiceschanged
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
